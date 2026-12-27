import { Theme } from '../types';

export function buildFrogFaviconSvg(theme: Theme): string {
  const body = theme.colors.frog[500];
  const light = theme.colors.frog[300];
  const dark = theme.colors.frog[800];
  const eyeWhite = '#ffffff';
  const cheek = theme.colors.frog[200];

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">`,
    // Eye bumps
    `<circle cx="19" cy="21" r="10.5" fill="${body}" stroke="${dark}" stroke-width="3"/>`,
    `<circle cx="45" cy="21" r="10.5" fill="${body}" stroke="${dark}" stroke-width="3"/>`,
    // Cute rounded frog head
    `<ellipse cx="32" cy="39" rx="25" ry="19" fill="${body}" stroke="${dark}" stroke-width="3"/>`,
    // Soft highlight / belly patch
    `<ellipse cx="32" cy="46" rx="14" ry="8.5" fill="${light}" opacity="0.7"/>`,
    // Eye whites
    `<circle cx="19" cy="21" r="6" fill="${eyeWhite}"/>`,
    `<circle cx="45" cy="21" r="6" fill="${eyeWhite}"/>`,
    // Pupils
    `<circle cx="20" cy="21" r="3" fill="${dark}"/>`,
    `<circle cx="44" cy="21" r="3" fill="${dark}"/>`,
    // Eye sparkles
    `<circle cx="21.5" cy="19.5" r="1.2" fill="${eyeWhite}"/>`,
    `<circle cx="45.5" cy="19.5" r="1.2" fill="${eyeWhite}"/>`,
    // Cheeks
    `<ellipse cx="16.5" cy="40" rx="4.2" ry="2.6" fill="${cheek}" opacity="0.9"/>`,
    `<ellipse cx="47.5" cy="40" rx="4.2" ry="2.6" fill="${cheek}" opacity="0.9"/>`,
    // Little nostrils
    `<circle cx="28.5" cy="35" r="1.3" fill="${dark}" opacity="0.75"/>`,
    `<circle cx="35.5" cy="35" r="1.3" fill="${dark}" opacity="0.75"/>`,
    // Happy smile
    `<path d="M23 41.5 Q32 48.5 41 41.5" fill="none" stroke="${dark}" stroke-width="2.6" stroke-linecap="round"/>`,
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
