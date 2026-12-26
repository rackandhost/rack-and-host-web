import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import net from 'node:net';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { promisify } from 'node:util';

/**
 * Full QA E2E & WCAG 2.2 AA suite against the compiled `dist/` bundle.
 * Specs:
 * - openspec/changes/v1-assets-and-code-cleanup/specs/design-system/spec.md
 * - openspec/changes/v1-assets-and-code-cleanup/specs/build-and-security/spec.md
 * - openspec/changes/v1-assets-and-code-cleanup/specs/journal-and-rss/spec.md
 * Sources:
 * - https://docs.astro.build/en/guides/testing/#end-to-end-testing
 * - https://playwright.dev/docs/accessibility-testing
 */

const CHROMIUM_CANDIDATES = [
  '/usr/bin/microsoft-edge-stable',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ??
  CHROMIUM_CANDIDATES.find((candidate) => existsSync(candidate));

test.use(executablePath ? { launchOptions: { executablePath } } : {});

const HTML_ROUTES = [
  '/',
  '/products',
  '/journal',
  '/journal/mando-v3-0-0',
  '/journal/mando-v3-0-1',
  '/studio',
  '/community',
  '/press',
] as const;

const ALL_HTML_PAGES = [...HTML_ROUTES, '/404'] as const;

const STATIC_ENDPOINTS = ['/rss.xml', '/sitemap-index.xml', '/robots.txt'] as const;

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];

const CONTENT_TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

const execFileAsync = promisify(execFile);

let httpServer: Server | undefined;
let baseURL = '';

async function getFreePort(): Promise<number> {
  const probe = net.createServer();
  const listening = Promise.withResolvers<void>();
  probe.once('error', listening.reject);
  probe.once('listening', listening.resolve);
  probe.listen(0, '127.0.0.1');
  await listening.promise;

  const address = probe.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const closed = Promise.withResolvers<void>();
  probe.close(() => closed.resolve());
  await closed.promise;
  return port;
}

function resolveRequestPath(root: string, pathname: string): string | null {
  let relative = decodeURIComponent(pathname);
  if (relative.endsWith('/')) relative += 'index.html';
  else if (!extname(relative)) relative += '/index.html';

  const absolute = normalize(join(root, relative));
  return absolute.startsWith(`${root}${sep}`) ? absolute : null;
}

function contentTypeFor(filePath: string): string {
  return CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream';
}

function createStaticServer(root: string): Server {
  return createServer(async (request, response) => {
    const pathname = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
    const filePath = resolveRequestPath(root, pathname);

    if (filePath) {
      try {
        const body = await readFile(filePath);
        response.writeHead(200, { 'content-type': contentTypeFor(filePath) });
        response.end(body);
        return;
      } catch {
        // Missing files fall through to the custom 404 page.
      }
    }

    const notFound = await readFile(join(root, '404.html'));
    response.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
    response.end(notFound);
  });
}

test.beforeAll(async () => {
  try {
    await execFileAsync('pnpm', ['run', 'build'], {
      cwd: process.cwd(),
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
      maxBuffer: 16 * 1024 * 1024,
    });
  } catch (error) {
    const details = error instanceof Error ? error.message : String(error);
    throw new Error(`astro build failed before E2E smoke checks:\n${details}`, { cause: error });
  }

  const root = resolve(process.cwd(), 'dist');
  const port = await getFreePort();
  baseURL = `http://127.0.0.1:${port}`;
  httpServer = createStaticServer(root);

  const listening = Promise.withResolvers<void>();
  httpServer.once('error', listening.reject);
  httpServer.listen(port, '127.0.0.1', listening.resolve);
  await listening.promise;
});

test.afterAll(async () => {
  if (!httpServer) return;
  const closed = Promise.withResolvers<void>();
  httpServer.close(() => closed.resolve());
  httpServer.closeAllConnections();
  await closed.promise;
});

function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

test('serves all primary routes and static endpoints with HTTP 200, SEO meta, and zero console errors', async ({
  page,
  request,
}) => {
  test.setTimeout(120_000);
  const errors = trackConsoleErrors(page);

  for (const endpoint of STATIC_ENDPOINTS) {
    const response = await request.get(`${baseURL}${endpoint}`);
    expect(response.status(), `status for ${endpoint}`).toBe(200);
  }

  const robotsBody = await (await request.get(`${baseURL}/robots.txt`)).text();
  expect(robotsBody).toContain('Allow: /');
  expect(robotsBody).toContain('Sitemap: https://rackandhost.com/sitemap-index.xml');

  const sitemapBody = await (await request.get(`${baseURL}/sitemap-index.xml`)).text();
  expect(sitemapBody).toContain('<sitemapindex');

  const rssBody = await (await request.get(`${baseURL}/rss.xml`)).text();
  expect(rssBody).toContain('<rss version="2.0">');

  for (const route of HTML_ROUTES) {
    const response = await page.goto(`${baseURL}${route}`, { waitUntil: 'load' });
    expect(response?.status(), `status for ${route}`).toBe(200);

    await expect(page.locator('a.skip-link'), `skip link on ${route}`).toHaveAttribute(
      'href',
      '#main',
    );
    await expect(page.locator('main#main'), `main landmark on ${route}`).toHaveCount(1);
    await expect(page.getByRole('banner'), `banner landmark on ${route}`).toHaveCount(1);
    await expect(page.getByRole('contentinfo'), `contentinfo landmark on ${route}`).toHaveCount(1);
    await expect(page.locator('h1'), `single h1 on ${route}`).toHaveCount(1);

    await expect(page.locator('link[rel="canonical"]'), `canonical on ${route}`).toHaveCount(1);
    await expect(page.locator('meta[name="theme-color"]'), `theme-color on ${route}`).toHaveCount(
      2,
    );
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
      'content',
      '1200',
    );
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute(
      'content',
      '630',
    );
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /.+/);
    await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute('content', /.+/);
  }

  expect(errors, 'console errors during route smoke checks').toEqual([]);
});

test('returns custom 404 page with noindex and zero canonical tags', async ({ page }) => {
  for (const route of ['/this-unit-does-not-exist', '/404']) {
    const response = await page.goto(`${baseURL}${route}`, { waitUntil: 'load' });
    expect(response?.status(), `status for ${route}`).toBe(404);
    await expect(page.locator('h1')).toContainText("This unit isn't in the rack.");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  }
});

test('has no broken internal links', async ({ page, request }) => {
  test.setTimeout(120_000);
  const hrefs = new Set<string>();

  for (const route of HTML_ROUTES) {
    await page.goto(`${baseURL}${route}`, { waitUntil: 'load' });
    const anchors = await page
      .locator('a[href^="/"]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('href') ?? ''));
    for (const href of anchors) {
      const path = href.split('#')[0];
      if (path && path !== '/404') hrefs.add(path);
    }
  }

  expect(hrefs.size, 'internal links discovered').toBeGreaterThan(0);

  for (const href of hrefs) {
    const response = await request.get(`${baseURL}${href}`);
    expect(response.status(), `internal link ${href}`).toBeLessThan(400);
  }
});

test('passes automated WCAG 2.2 AA audit across all HTML pages in dark and light themes', async ({
  browser,
}) => {
  test.setTimeout(180_000);

  for (const theme of ['dark', 'light'] as const) {
    const context = await browser.newContext();
    try {
      await context.addInitScript((selectedTheme) => {
        window.localStorage.setItem('rh-theme', selectedTheme);
      }, theme);
      const page = await context.newPage();

      for (const route of ALL_HTML_PAGES) {
        await page.goto(`${baseURL}${route}`, { waitUntil: 'load' });
        await expect(page.locator('html'), `theme on ${route}`).toHaveAttribute(
          'data-theme',
          theme,
        );

        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        const summary = results.violations
          .map((violation) => `${violation.id}: ${violation.nodes.map((n) => n.target.join(' ')).join(', ')}`)
          .join('\n');
        expect(results.violations, `WCAG 2.2 AA violations on ${route} (${theme}):\n${summary}`).toEqual(
          [],
        );
      }
    } finally {
      await context.close();
    }
  }
});

test('has zero duplicate DOM IDs and zero skipped heading levels across all HTML pages', async ({
  page,
}) => {
  for (const route of ALL_HTML_PAGES) {
    await page.goto(`${baseURL}${route}`, { waitUntil: 'load' });

    const { duplicates, headingSkips } = await page.evaluate(() => {
      const seen = new Set<string>();
      const dupes: string[] = [];
      for (const el of document.querySelectorAll('[id]')) {
        if (!el.id) continue;
        if (seen.has(el.id)) dupes.push(el.id);
        seen.add(el.id);
      }

      const levels = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((el) =>
        Number(el.tagName.slice(1)),
      );
      const skips: string[] = [];
      if (levels.length === 0 || levels[0] !== 1) {
        skips.push(`first heading is h${levels[0] ?? 'none'}`);
      }
      for (let i = 1; i < levels.length; i++) {
        if (levels[i] > levels[i - 1] + 1) {
          skips.push(`h${levels[i - 1]} -> h${levels[i]}`);
        }
      }

      return { duplicates: dupes, headingSkips: skips };
    });

    expect(duplicates, `duplicate IDs on ${route}`).toEqual([]);
    expect(headingSkips, `heading level skips on ${route}`).toEqual([]);
  }
});

test('defaults to dark when localStorage is empty and persists dark, light, and system modes', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(`${baseURL}/`, { waitUntil: 'load' });

  const root = page.locator('html');
  const stored = () => page.evaluate(() => localStorage.getItem('rh-theme'));

  expect(await stored()).toBeNull();
  await expect(root).toHaveAttribute('data-theme-mode', 'dark');
  await expect(root).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('radio', { name: 'Light theme' }).click();
  await expect(root).toHaveAttribute('data-theme-mode', 'light');
  await expect(root).toHaveAttribute('data-theme', 'light');
  expect(await stored()).toBe('light');

  await page.reload({ waitUntil: 'load' });
  await expect(root).toHaveAttribute('data-theme-mode', 'light');
  await expect(root).toHaveAttribute('data-theme', 'light');

  await page.getByRole('radio', { name: 'Dark theme' }).click();
  await expect(root).toHaveAttribute('data-theme-mode', 'dark');
  await expect(root).toHaveAttribute('data-theme', 'dark');
  expect(await stored()).toBe('dark');

  await page.reload({ waitUntil: 'load' });
  await expect(root).toHaveAttribute('data-theme-mode', 'dark');
  await expect(root).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('radio', { name: 'Auto (system) theme' }).click();
  await expect(root).toHaveAttribute('data-theme-mode', 'system');
  await expect(root).toHaveAttribute('data-theme', 'light');
  expect(await stored()).toBe('system');

  await page.reload({ waitUntil: 'load' });
  await expect(root).toHaveAttribute('data-theme-mode', 'system');
  await expect(root).toHaveAttribute('data-theme', 'light');
});

test('switches MandoShowcase tabs and loads 1600px screenshots on Home', async ({ page }) => {
  await page.goto(`${baseURL}/`, { waitUntil: 'load' });

  const img = page.locator('img.ms-shot-img');
  const mochaTab = page.getByRole('tab', { name: 'Mocha' });
  await expect(mochaTab).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1600);

  let previousSrc = await img.getAttribute('src');
  for (const label of ['Dark', 'Light', 'Configurator'] as const) {
    const tab = page.getByRole('tab', { name: label });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');

    const nextSrc = await img.getAttribute('src');
    expect(nextSrc).not.toBe(previousSrc);
    previousSrc = nextSrc;

    await expect
      .poll(() =>
        img.evaluate((el: HTMLImageElement) => ({ complete: el.complete, width: el.naturalWidth })),
      )
      .toEqual({ complete: true, width: 1600 });
  }
});

test('filters journal categories with empty state and renders article TOC anchors and publishedTime', async ({
  page,
}) => {
  await page.goto(`${baseURL}/journal`, { waitUntil: 'load' });

  const unitMeta = page.locator('[data-unit-meta]');
  const emptyState = page.locator('[data-journal-empty]');
  const list = page.locator('.journal-list');
  const status = page.locator('[data-filter-status]');

  await expect(unitMeta).toHaveText('2 entries');
  await expect(emptyState).toBeHidden();
  await expect(list).toBeVisible();

  const engineeringBtn = page.locator('button[data-filter="engineering"]');
  await engineeringBtn.click();
  await expect(engineeringBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(unitMeta).toHaveText('0 entries');
  await expect(emptyState).toBeVisible();
  await expect(list).toBeHidden();
  await expect(status).toContainText('0 entries');

  const allBtn = page.locator('button[data-filter="all"]');
  await allBtn.click();
  await expect(allBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(unitMeta).toHaveText('2 entries');
  await expect(emptyState).toBeHidden();
  await expect(list).toBeVisible();

  await page.goto(`${baseURL}/journal/mando-v3-0-0`, { waitUntil: 'load' });
  await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute(
    'content',
    /^2026-12-06/,
  );

  for (const id of ['new', 'upgrade', 'links']) {
    await expect(page.locator(`.article-toc a[href="#${id}"]`)).toHaveCount(1);
    await expect(page.locator(`h2#${id}`)).toHaveCount(1);
  }

  await page.goto(`${baseURL}/journal/mando-v3-0-1`, { waitUntil: 'load' });
  for (const id of ['changes', 'quality', 'upgrade', 'links']) {
    await expect(page.locator(`.article-toc a[href="#${id}"]`)).toHaveCount(1);
    await expect(page.locator(`h2#${id}`)).toHaveCount(1);
  }
});

test('copies press descriptions and serves every press kit download with HTTP 200', async ({
  page,
  request,
}) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`${baseURL}/press`, { waitUntil: 'load' });

  const firstCopyBtn = page.locator('button.press-copy').first();
  await firstCopyBtn.click();
  await expect(firstCopyBtn).toHaveAttribute('data-copied', 'true');
  await expect(firstCopyBtn).toHaveText('Copied');
  await expect(page.locator('.bio-head [role="status"]').first()).toContainText(
    'copied to clipboard',
  );

  const downloadHrefs = await page
    .locator('a[href^="/press/"][download]')
    .evaluateAll((els) =>
      Array.from(new Set(els.map((el) => el.getAttribute('href') ?? '').filter(Boolean))),
    );
  expect(downloadHrefs.length).toBeGreaterThanOrEqual(6);

  for (const href of downloadHrefs) {
    const response = await request.get(`${baseURL}${href}`);
    expect(response.status(), `press download ${href}`).toBe(200);
    expect((await response.body()).byteLength, `press file size ${href}`).toBeGreaterThan(0);
  }
});

test('opens and closes mobile details navigation on Escape and outside click at 390px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(`${baseURL}/`, { waitUntil: 'load' });

  const navDetails = page.locator('details[data-mobile-nav]');
  const summary = navDetails.locator('summary');

  await summary.click();
  await expect(navDetails).toHaveAttribute('open', '');

  await page.keyboard.press('Escape');
  await expect(navDetails).not.toHaveAttribute('open', '');
  await expect(summary).toBeFocused();

  await summary.click();
  await expect(navDetails).toHaveAttribute('open', '');

  await page.locator('main#main').click({ position: { x: 16, y: 24 } });
  await expect(navDetails).not.toHaveAttribute('open', '');
});

test('ensures all images load cleanly with 1x/2x HiDPI screenshots and srcset assets', async ({
  browser,
  page,
}) => {
  for (const route of HTML_ROUTES) {
    await page.goto(`${baseURL}${route}`, { waitUntil: 'load' });
    const count = await page.locator('img').count();

    for (let i = 0; i < count; i++) {
      const img = page.locator('img').nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(
          () => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
          `image #${i} loaded on ${route}`,
        )
        .toBe(true);
    }
  }

  await page.goto(`${baseURL}/`, { waitUntil: 'load' });
  await expect(page.locator('img.ms-logo')).toHaveAttribute('srcset', /2x/);
  await expect(page.locator('img.ms-shot-img')).toHaveAttribute('srcset', /2x/);
  await expect
    .poll(() => page.locator('img.ms-shot-img').evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBe(1600);

  await page.goto(`${baseURL}/products`, { waitUntil: 'load' });
  await expect(page.locator('img.product-logo')).toHaveAttribute('srcset', /2x/);
  await expect(page.locator('.browser-frame img')).toHaveAttribute('srcset', /2x/);
  await expect
    .poll(() =>
      page.locator('.browser-frame img').evaluate((el: HTMLImageElement) => el.naturalWidth),
    )
    .toBe(1600);

  const thumbCount = await page.locator('.product-thumbs img').count();
  expect(thumbCount).toBe(3);
  for (let i = 0; i < thumbCount; i++) {
    await expect(page.locator('.product-thumbs img').nth(i)).toHaveAttribute('srcset', /2x/);
  }

  await page.goto(`${baseURL}/press`, { waitUntil: 'load' });
  await expect(page.locator('.asset-preview--mando img')).toHaveAttribute('srcset', /2x/);
  await expect(page.locator('.asset-preview--shot img')).toHaveAttribute('srcset', /2x/);

  await page.goto(`${baseURL}/journal/mando-v3-0-0`, { waitUntil: 'load' });
  await expect(page.locator('img.article-hero-img')).toHaveAttribute('srcset', /2x/);
  await expect
    .poll(() =>
      page.locator('img.article-hero-img').evaluate((el: HTMLImageElement) => el.naturalWidth),
    )
    .toBe(1600);

  // Verify 2x Retina displays actually decode the 3200px asset bitmap.
  const retinaContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  try {
    const retinaPage = await retinaContext.newPage();
    await retinaPage.goto(`${baseURL}/`, { waitUntil: 'load' });
    const decodedWidth = await retinaPage.locator('img.ms-shot-img').evaluate(async (el: HTMLImageElement) => {
      const response = await fetch(el.currentSrc);
      const blob = await response.blob();
      const bitmap = await createImageBitmap(blob);
      const width = bitmap.width;
      bitmap.close();
      return {
        selectedDifferent2xSrc: el.currentSrc !== new URL(el.getAttribute('src') ?? '', window.location.href).toString(),
        bitmapWidth: width,
      };
    });
    expect(decodedWidth).toEqual({
      selectedDifferent2xSrc: true,
      bitmapWidth: 3200,
    });
  } finally {
    await retinaContext.close();
  }
});

test('disables CSS animations and transitions when prefers-reduced-motion is reduce', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${baseURL}/`, { waitUntil: 'load' });

  const motion = await page.evaluate(() => {
    const led = document.querySelector('.led-live');
    const btn = document.querySelector('.btn-primary');
    return {
      ledAnimation: led ? getComputedStyle(led).animationName : null,
      btnTransition: btn ? getComputedStyle(btn).transitionDuration : null,
    };
  });

  expect(motion.ledAnimation).toBe('none');
  expect(motion.btnTransition).toBe('0s');
});

test('has zero horizontal overflow at 390px and 1440px across all HTML pages', async ({
  page,
}) => {
  test.setTimeout(120_000);

  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ALL_HTML_PAGES) {
      await page.goto(`${baseURL}${route}`, { waitUntil: 'load' });
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(
        overflow.scrollWidth,
        `horizontal overflow on ${route} at ${width}px`,
      ).toBeLessThanOrEqual(overflow.clientWidth);
    }
  }
});
