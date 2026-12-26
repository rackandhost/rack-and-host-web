export interface NavLink {
  href: string;
  label: string;
  external?: boolean;
}

export const SITE = {
  name: 'Rack&Host',
  domain: 'rackandhost.com',
  url: 'https://rackandhost.com',
  defaultDescription:
    'Independent software studio building thoughtful, open-source tools for the self-hosting ecosystem.',
  tagline: 'Independent software studio. Open source, privacy first, built in public.',
  journalTitle: 'Rack&Host Journal',
  journalDescription:
    'Product updates, engineering, design and the rest of building small software in public.',
  ogImage: '/og-default.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Rack&Host — Tools for a digital world of your own',
  themeColor: {
    dark: '#121212',
    light: '#F3F3F2',
  },
  emails: {
    hello: 'hello@rackandhost.com',
    press: 'press@rackandhost.com',
  },
  links: {
    github: 'https://github.com/rackandhost',
    githubHandle: 'github.com/rackandhost',
    buyMeACoffee: 'https://www.buymeacoffee.com/rackandhost',
    buyMeACoffeeHandle: 'buymeacoffee.com/rackandhost',
    rss: '/rss.xml',
  },
} as const;

export const NAV_LINKS: readonly NavLink[] = [
  { href: '/products', label: 'Products' },
  { href: '/journal', label: 'Journal' },
  { href: '/studio', label: 'Studio' },
  { href: '/community', label: 'Community' },
  { href: '/press', label: 'Press' },
];

export const FOOTER_STUDIO_LINKS: readonly NavLink[] = [
  { href: '/studio', label: 'About' },
  { href: '/journal', label: 'Journal' },
  { href: '/press', label: 'Press kit' },
];

export const FOOTER_COMMUNITY_LINKS: readonly NavLink[] = [
  { href: SITE.links.github, label: 'GitHub', external: true },
  { href: SITE.links.buyMeACoffee, label: 'Buy Me a Coffee', external: true },
  { href: SITE.links.rss, label: 'RSS feed' },
];
