import localFont from 'next/font/local';

export const cormorant = localFont({
  src: [
    { path: '../../public/fonts/cormorant-garamond-600.woff2', weight: '600', style: 'normal' },
    { path: '../../public/fonts/cormorant-garamond-700.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-cormorant',
});

export const openSans = localFont({
  src: [
    { path: '../../public/fonts/open-sans-400.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/open-sans-600.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-open-sans',
});

export const plex = localFont({
  src: [
    { path: '../../public/fonts/ibm-plex-sans-600.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-plex',
});
