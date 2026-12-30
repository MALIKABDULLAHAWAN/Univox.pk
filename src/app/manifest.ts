import type { MetadataRoute } from 'next';

/** What a phone uses when someone adds the site to their home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'UniVox PK',
    short_name: 'univox',
    start_url: '/',
    display: 'standalone',
    background_color: '#f4f4f8',
    theme_color: '#2f3ef0',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
