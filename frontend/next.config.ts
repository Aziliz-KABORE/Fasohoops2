import type { NextConfig } from 'next';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:8080';
const publicApiOrigin = process.env.NEXT_PUBLIC_API_URL ?? '';
const connectSrc = [
  "'self'",
  'https://www.cinetpay.com',
  ...(publicApiOrigin ? [publicApiOrigin] : []),
].join(' ');

const nextConfig: NextConfig = {
  turbopack: {
    root: rootDir,
  },
  outputFileTracingIncludes: {
    '/logo': ['./src/app/(app)/logo.img/**/*', './public/logo.svg'],
  },

  headers() {
    return [
      {
        // Sécurité : en-têtes HTTP pour toutes les routes
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'prefetch' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
          {
            key: 'Content-Security-Policy',
            value: `default-src 'self'; script-src 'self' 'unsafe-inline' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; media-src 'self' https: blob:; connect-src ${connectSrc}; frame-src 'self' https://www.google.com/recaptcha/; object-src 'none'; base-uri 'self'; form-action 'self';`,
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },

  rewrites() {
    return [{ source: '/api/:path*', destination: `${apiTarget}/api/:path*` }];
  },
};

export default nextConfig;
