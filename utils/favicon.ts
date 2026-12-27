import { Theme } from '../types';

export function buildFrogFaviconSvg(theme: Theme): string {
  const accent = theme.colors.frog[500];
  const bg = '#ffffff';

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">`,
    `<rect x="2" y="2" width="60" height="60" rx="14" fill="${bg}"/>`,
    `<text x="32" y="45.5" text-anchor="middle" font-family="Nunito, 'SF Pro Rounded', ui-rounded, system-ui, -apple-system, sans-serif" font-size="40" font-weight="800" letter-spacing="-1.5" fill="${accent}">ft</text>`,
    `</svg>`,
  ].join('');
}

export function updateFrogFavicon(theme: Theme): void {
  if (typeof document === 'undefined') return;
  const svg = buildFrogFaviconSvg(theme);
  const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;

  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/svg+xml';
  link.href = href;
}
