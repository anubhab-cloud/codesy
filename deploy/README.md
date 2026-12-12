# Production dashboard recovery

The screenshot matches the dashboard in `anubhab-cloud/codesy`. The public host could not be reached from the editing environment; its active checkout and proxy are not yet verified. Do not overwrite an existing working TLS configuration or provision new resources.

1. On the existing EC2 host, inspect the active Git checkout, Git SHA, service definitions, reverse proxy and logs. Confirm which repo/branch is running. Confirm the Labs API registers `/api/v1/progress/dashboard` and `/api/v1/auth/me`.
2. Compare upstream loopback requests to the same paths at the public origin. For example, `curl -i http://127.0.0.1:4000/api/v1/progress/dashboard`. If the upstream is 200 but the public endpoint is 404, correct the existing reverse proxy. If the upstream is 404, verify the running ASGI app and configured API prefix first.
3. Preserve the full paths: /api/v1/* to 4000, /api/learning/* to 8006, /api/classroom/* to 8000. Vite's proxy only covers dev/preview. The included Caddyfile is a reference; validate and adapt it to existing HTTPS before reloading. Do not strip /api/v1 or send unknown API routes to index.html.
4. Rebuild the frontend from the reviewed commit, using `VITE_API_BASE_URL=/api/v1`. Run npm ci, npm run lint, npm test and npm run build in apps/web. Use the existing deployment process, not a new server. Confirm persistent database, production secrets, service restart policy and loopback-only backend bindings. Do not enable unisolated learner execution.
5. Run `python3 deploy/smoke.py https://54.252.42.150` from a network that can reach the host. It checks real JSON routes, not only health. Then verify login/registration with a test account, dashboard refresh, all navigation, mobile layout, and browser Network/Console. The smoke script is read-only and assumes guest endpoints are enabled; use the appropriate authorized test session if production requires authentication.

The frontend patch labels API failures by route, keeps successful dashboard data when other requests fail, provides an outage fallback, stops the false live-sync indicator, and removes synthetic activity counts. It does not claim that a server-side routing fault has been repaired. CI and live deployment validation remain pending.

## Vercel frontend

Use project root `apps/web`, Vite framework, build command `npm run build` and output directory `dist`. The checked-in Vercel rewrites forward all three API prefixes to the previously supplied EC2 HTTPS origin `https://54.252.42.150` while preserving paths and keeping the browser on the Vercel origin. Set or remove any conflicting `VITE_API_BASE_URL` value so the browser uses `/api/v1`. Verify the EC2 origin and TLS before sending real user data; change the rewrite destination if the server address changes. Run the read-only smoke script against the Vercel preview and check the browser, then promote only after verification.

GitHub Actions checkout failed on the existing `AI classroom` gitlink because no URL is recorded in .gitmodules. Web-only CI now fetches the exact event commit without recursive submodule cleanup. The gitlink itself is preserved; its real repository URL or vendored source still needs to be recovered for a reproducible classroom backend deployment.
