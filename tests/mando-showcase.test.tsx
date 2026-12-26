import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MandoShowcase, {
  type MandoShowcaseProps,
  type ShowcaseHighlight,
  type ShowcaseScreenshot,
} from '../src/components/MandoShowcase';

/**
 * Unit and component tests for the interactive MandoShowcase island.
 * Spec: openspec/changes/v1-assets-and-code-cleanup/specs/journal-and-rss/spec.md
 */

const screenshotsFixture: ShowcaseScreenshot[] = [
  {
    id: 'mocha',
    label: 'Mocha',
    dotColor: '#CBA6F7',
    dotBorder: 'rgba(17, 17, 27, 0.25)',
    caption: 'Real screenshots · Mando v3 · Dashboard · Sidebar · Catppuccin Mocha',
    src: '/_astro/mando-v3-dashboard-mocha-1x.webp',
    srcSet: '/_astro/mando-v3-dashboard-mocha-1x.webp 1x, /_astro/mando-v3-dashboard-mocha-2x.webp 2x',
    alt: 'The Mando v3 dashboard with the sidebar layout in the Catppuccin Mocha theme',
    width: 1600,
    height: 1000,
  },
  {
    id: 'dark',
    label: 'Dark',
    dotColor: '#1F2335',
    dotBorder: 'rgba(205, 214, 244, 0.35)',
    caption: 'Real screenshots · Mando v3 · Dashboard · Dark theme',
    src: '/_astro/mando-v3-dark-1x.webp',
    srcSet: '/_astro/mando-v3-dark-1x.webp 1x, /_astro/mando-v3-dark-2x.webp 2x',
    alt: 'Mando v3 in the Dark theme',
    width: 1600,
    height: 1000,
  },
  {
    id: 'light',
    label: 'Light',
    dotColor: '#F5F6F8',
    dotBorder: 'rgba(17, 17, 27, 0.25)',
    caption: 'Real screenshots · Mando v3 · Dashboard · Light theme',
    src: '/_astro/mando-v3-light-1x.webp',
    srcSet: '/_astro/mando-v3-light-1x.webp 1x, /_astro/mando-v3-light-2x.webp 2x',
    alt: 'Mando v3 in the Light theme',
    width: 1600,
    height: 1000,
  },
  {
    id: 'configurator',
    label: 'Configurator',
    dotColor: '#89B4FA',
    caption: 'Real screenshots · Mando v3 · Visual configurator',
    src: '/_astro/mando-v3-configurator-1x.webp',
    srcSet: '/_astro/mando-v3-configurator-1x.webp 1x, /_astro/mando-v3-configurator-2x.webp 2x',
    alt: 'The Mando v3 visual configurator',
    width: 1600,
    height: 1000,
  },
];

const highlightsFixture: ShowcaseHighlight[] = [
  {
    code: '01 · Layout',
    title: 'Sidebar or top bar',
    copy: 'Both layouts ship in v3 and adapt to tablet and phone.',
  },
  {
    code: '02 · Search',
    title: 'Spotlight search',
    copy: 'Press / to find an app or bookmark, or send the query to the web.',
  },
  {
    code: '03 · Configurator',
    title: 'Edit YAML through forms',
    copy: 'Copy, download or save dashboard.yaml to the server.',
  },
];

const baseProps: MandoShowcaseProps = {
  unitId: 'UNIT-01',
  name: 'Mando',
  version: 'v3.0.0',
  license: 'GPL-3.0',
  releaseIsoDate: '2026-12-06',
  headline: 'A calmer home for your self-hosted apps.',
  summary:
    'An open-source, design-focused dashboard for homelabs. Search, group and reach your services from one lightweight page, configured in a YAML file you own.',
  accent: '#CBA6F7',
  accentInk: '#11111B',
  href: 'https://getmando.rackandhost.com',
  repoHref: 'https://github.com/rackandhost/getmando',
  docsHref: 'https://github.com/rackandhost/getmando#readme',
  releasesHref: 'https://getmando.rackandhost.com/releases',
  containerImage: 'ghcr.io/rackandhost/getmando:latest',
  chromeUrl: 'mando.home.lan',
  logoSrc: '/_astro/mando-logo-1x.webp',
  logoSrcSet: '/_astro/mando-logo-1x.webp 1x, /_astro/mando-logo-2x.webp 2x',
  logoWidth: 44,
  logoHeight: 45,
  screenshots: screenshotsFixture,
  highlights: highlightsFixture,
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('MandoShowcase', () => {
  it('renders HiDPI logo, eager LCP screenshot, release metadata, and highlights', () => {
    render(<MandoShowcase {...baseProps} />);

    const logo = screen.getByRole('img', { name: 'Mando logo' });
    expect(logo).toHaveAttribute('src', '/_astro/mando-logo-1x.webp');
    expect(logo).toHaveAttribute(
      'srcset',
      '/_astro/mando-logo-1x.webp 1x, /_astro/mando-logo-2x.webp 2x',
    );
    expect(logo).toHaveAttribute('width', '44');
    expect(logo).toHaveAttribute('height', '45');

    const metaPill = screen.getByRole('group', { name: 'Mando release metadata' });
    expect(metaPill).toHaveTextContent('UNIT-01');
    expect(metaPill).toHaveTextContent('GPL-3.0');
    expect(metaPill).toHaveTextContent('2026-12-06');

    const shot = screen.getByRole('img', { name: screenshotsFixture[0].alt });
    expect(shot).toHaveAttribute('src', screenshotsFixture[0].src);
    expect(shot).toHaveAttribute('srcset', screenshotsFixture[0].srcSet);
    expect(shot).toHaveAttribute('loading', 'eager');
    expect(shot).toHaveAttribute('fetchpriority', 'high');
    expect(screen.getByText(screenshotsFixture[0].caption)).toBeInTheDocument();

    for (const item of highlightsFixture) {
      expect(screen.getByText(item.code)).toBeInTheDocument();
      expect(screen.getByText(item.title)).toBeInTheDocument();
    }
  });

  it('switches active tab, caption, image, and panel aria-labelledby on click', async () => {
    const user = userEvent.setup();
    render(<MandoShowcase {...baseProps} />);

    const mochaTab = screen.getByRole('tab', { name: 'Mocha' });
    const darkTab = screen.getByRole('tab', { name: 'Dark' });

    await user.click(darkTab);

    expect(mochaTab).toHaveAttribute('aria-selected', 'false');
    expect(mochaTab).toHaveAttribute('tabindex', '-1');
    expect(darkTab).toHaveAttribute('aria-selected', 'true');
    expect(darkTab).toHaveAttribute('tabindex', '0');

    expect(screen.getByText(screenshotsFixture[1].caption)).toBeInTheDocument();
    const shot = screen.getByRole('img', { name: screenshotsFixture[1].alt });
    expect(shot).toHaveAttribute('src', screenshotsFixture[1].src);
    expect(shot).toHaveAttribute('srcset', screenshotsFixture[1].srcSet);
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'mando-tab-dark');
  });

  it('supports ArrowRight, ArrowLeft, Home, and End keyboard navigation across tabs', async () => {
    const user = userEvent.setup();
    render(<MandoShowcase {...baseProps} />);

    const mochaTab = screen.getByRole('tab', { name: 'Mocha' });
    const darkTab = screen.getByRole('tab', { name: 'Dark' });
    const configuratorTab = screen.getByRole('tab', { name: 'Configurator' });

    mochaTab.focus();
    expect(mochaTab).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(darkTab).toHaveFocus();
    expect(darkTab).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{End}');
    expect(configuratorTab).toHaveFocus();
    expect(configuratorTab).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowRight}');
    expect(mochaTab).toHaveFocus();
    expect(mochaTab).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowLeft}');
    expect(configuratorTab).toHaveFocus();
    expect(configuratorTab).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{Home}');
    expect(mochaTab).toHaveFocus();
    expect(mochaTab).toHaveAttribute('aria-selected', 'true');
  });

  it('copies the container image to clipboard, announces status, and resets after 2 seconds', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<MandoShowcase {...baseProps} />);

    const copyBtn = screen.getByRole('button', {
      name: 'Copy Docker image ghcr.io/rackandhost/getmando:latest',
    });

    await act(async () => {
      fireEvent.click(copyBtn);
    });

    expect(writeText).toHaveBeenCalledWith('ghcr.io/rackandhost/getmando:latest');
    expect(copyBtn).toHaveTextContent('Copied');
    expect(copyBtn).toHaveAttribute('data-copied', 'true');
    expect(copyBtn).toHaveAttribute('data-state', 'copied');

    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent('ghcr.io/rackandhost/getmando:latest copied to clipboard.');

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(copyBtn).toHaveTextContent('Copy');
    expect(copyBtn).toHaveAttribute('data-state', 'idle');
    expect(copyBtn).not.toHaveAttribute('data-copied');
  });

  it('announces an error and resets when copying the container image fails', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockRejectedValue(new Error('Clipboard blocked'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<MandoShowcase {...baseProps} />);

    const copyBtn = screen.getByRole('button', {
      name: 'Copy Docker image ghcr.io/rackandhost/getmando:latest',
    });

    await act(async () => {
      fireEvent.click(copyBtn);
    });

    expect(copyBtn).toHaveTextContent('Failed');
    expect(copyBtn).toHaveAttribute('data-state', 'error');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Could not copy ghcr.io/rackandhost/getmando:latest.',
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(copyBtn).toHaveTextContent('Copy');
    expect(copyBtn).toHaveAttribute('data-state', 'idle');
  });

  it('renders nothing when screenshots is empty', () => {
    const { container } = render(<MandoShowcase {...baseProps} screenshots={[]} />);
    expect(container.firstChild).toBeNull();
  });
});
