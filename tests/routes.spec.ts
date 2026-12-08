import { test, expect, type Page } from '@playwright/test';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import net from 'node:net';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { promisify } from 'node:util';

/**
 * End-to-end smoke checks: routes, navigation, accessibility landmarks, theme
 * persistence, and horizontal overflow.
 * Specs:
 * - openspec/changes/rack-and-host-web-v1/specs/pages-and-navigation/spec.md
 * - openspec/changes/rack-and-host-web-v1/specs/design-system/spec.md
 * Sources:
 * - https://docs.astro.build/en/guides/testing/#end-to-end-testing
 * - https://playwright.dev/docs/intro
 * - https://playwright.dev/docs/test-webserver
 *
 * The suite builds the static site and serves `dist/` on a free port, so the
 * checks run against the same output that is deployed. A system Chromium build
 * is used when available; override with PLAYWRIGHT_CHROMIUM_EXECUTABLE.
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

const PRIMARY_ROUTES = [
  '/',
  '/products',
  '/journal',
  '/journal/mando-v3-0-0',
  '/studio',
  '/community',
  '/press',
  '/rss.xml',
] as const;

const HTML_ROUTES = PRIMARY_ROUTES.filter((route) => !route.endsWith('.xml'));

const CONTENT_TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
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

test('serves every primary route with HTTP 200, no console errors, and stable landmarks', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const errors = trackConsoleErrors(page);

  for (const route of PRIMARY_ROUTES) {
    const response = await page.goto(`${baseURL}${route}`, { waitUntil: 'load' });
    expect(response?.status(), `status for ${route}`).toBe(200);
  }

  for (const route of HTML_ROUTES) {
    await page.goto(`${baseURL}${route}`, { waitUntil: 'load' });
    await expect(page.locator('a.skip-link'), `skip link on ${route}`).toHaveAttribute(
      'href',
      '#main',
    );
    await expect(page.locator('main#main'), `main landmark on ${route}`).toHaveCount(1);
    await expect(page.getByRole('banner'), `banner landmark on ${route}`).toHaveCount(1);
    await expect(page.getByRole('contentinfo'), `contentinfo landmark on ${route}`).toHaveCount(1);
    await expect(page.locator('h1'), `single h1 on ${route}`).toHaveCount(1);
  }

  expect(errors, 'console errors during route smoke checks').toEqual([]);
});

test('returns the custom 404 page for unknown routes', async ({ page }) => {
  for (const route of ['/this-unit-does-not-exist', '/404']) {
    const response = await page.goto(`${baseURL}${route}`, { waitUntil: 'load' });
    expect(response?.status(), `status for ${route}`).toBe(404);
    await expect(page.locator('h1')).toContainText("This unit isn't in the rack.");
  }
});

test('has no broken internal links', async ({ page, request }) => {
  test.setTimeout(120_000);
  const hrefs = new Set<string>();

  for (const route of PRIMARY_ROUTES) {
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

test('persists dark, light, and system theme modes across reloads', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(`${baseURL}/`, { waitUntil: 'load' });

  const root = page.locator('html');
  const stored = () => page.evaluate(() => localStorage.getItem('rh-theme'));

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

test('has zero horizontal overflow at 390px and 1440px', async ({ page }) => {
  test.setTimeout(120_000);

  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of HTML_ROUTES) {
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
