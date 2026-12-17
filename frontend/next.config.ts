import type { NextConfig } from 'next';

const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:8080';

const nextConfig: NextConfig = {
  // Next.js types this extension hook with `any`; its own webpack config API
  // does not expose a stable public type for `resolve.alias`.
  webpack(config, { isServer }) {
    // MSW's browser entry is intentionally unavailable to Node. The worker is
    // started from a client effect, so keep that entry out of server bundles.
    if (isServer) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      config.resolve.alias['msw/browser'] = false;
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return config;
  },
  rewrites() {
    return [{ source: '/api/:path*', destination: `${apiTarget}/api/:path*` }];
  },
};

export default nextConfig;
