import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FasoHoops.BF — Basketball Burkinabè',
    short_name: 'FasoHoops.BF',
    description:
      'Plateforme nationale de détection, de recrutement et de suivi du basketball au Burkina Faso, en partenariat avec la FEBBA.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#0B0F1A',
    theme_color: '#E8590C',
    lang: 'fr',
    categories: ['sports', 'social'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
