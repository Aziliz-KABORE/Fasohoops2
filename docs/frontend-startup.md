# Frontend startup note

Next.js 16 defaults to Turbopack, but this checkout still has a custom Webpack hook in
`frontend/next.config.ts` that aliases `msw/browser` out of the server bundle. Until that
configuration is migrated to a verified Turbopack-compatible client-only boundary, the frontend
uses the explicit `--webpack` fallback for `dev` and `build`; Playwright already uses the same
bundler.

The fallback is intentional and temporary. `next.config.ts` also sets `turbopack.root` to the
frontend directory so a future Turbopack run resolves the local `frontend/package-lock.json`
instead of a parent workspace lockfile.
