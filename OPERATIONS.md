# Running and deploying Algoground

## Baseline

Use Node 24 and npm. Install with `npm ci`, then `npm run dev`. For a production check run `npm run build` followed by `npm start`. This project needs a Node server for API routes and a browser capable of Web Workers and WebAssembly. Serve the generated worker and static files from the same deployment. The build does not run migrations.

An empty environment runs a browser-local preview, including all four language runtimes. Optional services are server-side. Never put credentials in NEXT_PUBLIC variables, source code, editor examples or build logs. Use untracked .env.local in development and a server secret manager in production.

| Setting | Use |
| --- | --- |
| DATABASE_URL | PostgreSQL connection for guest activity and accounts. Use the provider's verified TLS configuration and an application role with only the required table privileges. |
| APP_ORIGIN | Exact public origin, e.g. https://learn.example.org without a trailing slash. Required for OAuth. Also used for write and execution origin checks behind a proxy. |
| GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET | OAuth app credentials. Configure the callback as APP_ORIGIN followed by /api/auth. |
| JUDGE0_URL | HTTPS base URL of a dedicated isolated Judge0 CE service. No credentials, query parameters or fragments in the URL. |
| JUDGE0_AUTH_TOKEN | Required. Server-only token accepted by the isolated Judge0 API via X-Auth-Token. |
| EXECUTION_PUBLIC_GUARD_CONFIGURED | Leave unset until sandbox and gateway controls have been verified. Set to true to enable the remote route with JUDGE0_URL. |
| CHROME_PATH | Optional executable path for browser tests. Defaults to the packaged Linux Chromium. |
| AG_TEST_ORIGIN | Enables the integration test. Set only for a disposable server and database. |

## Database

Back up an existing database and test the migration on a copy first. With DATABASE_URL exported in the shell, run the following as the migration owner.

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/0001_accounts.sql
```

The SQL uses a transaction and can run twice. It keeps the original guest activity table and adds profiles, sessions, learning_entries and learning_history. It assumes the existing activity table matches src/db/schema.ts. An existing table with an incompatible definition needs explicit reconciliation first. Use the SQL migration on this branch instead of running an additional schema push. Grant the application role access to these tables and configure connection pool capacity against the deployment replica count.

Check /api/work in a clean browser. Without a database the response contains local=true. With a database, a new guest receives a workspace cookie. Test saving a note and reloading. An unavailable database should show a warning. Avoid signing out with unsaved work.

## GitHub accounts

Create a GitHub OAuth app for the deployment, set both credentials, the database and the exact APP_ORIGIN. Use HTTPS in production. For local development use http://localhost:3000 with the matching callback. Start at My Learning → Sign in with GitHub. Verify login, failed callbacks, two devices using the same ID, logout and a different account on the same device. GitHub handles account recovery. Sign-out revokes the current session. Revoke all sessions for an owner by deleting that owner's sessions rows. The app does not request repository scopes or store the provider access token.

Guest data stays separate. Local preview storage does not migrate automatically to database storage. Signed-in writes are per item, latest persisted value wins. Set retention and cleanup schedules for expired sessions, guest data and learning history before public release. Rate-limit authentication and writes at the gateway. Do not cache API responses or log authorization codes, tokens, learner input or source.

## Execution

JavaScript uses an isolated synchronous QuickJS runtime in a fresh browser worker. It has no host filesystem, DOM or network imports. Avoid secrets in examples. The local runner does not provide a Node environment or a browser event loop.

### Python (free, browser-local)

Build/dev copies the pinned Pyodide npm package into `public/runtime/pyodide/314.0.8/` using Next config. The five required runtime files total about 13 MB; a small standalone ES module worker is generated separately so Next cannot silently downgrade it to a classic worker. They are fetched only when Python is selected. No CDN, paid API, credentials or additional server is required. Keep the dev dependencies installed at build time (`npm ci --include=dev`). The versioned assets have long-lived cache headers. If first use fails, verify the deployment serves the .mjs, .wasm, .zip and lock JSON files at that prefix without authentication redirects. Check the browser console and network panel. Python errors are displayed locally and do not trigger an upload to Judge0. This worker is for code the learner chooses to run, not a boundary for automatically executing untrusted third-party Python. Its JavaScript bridge can access browser worker capabilities. Don't run unknown source or store secrets in exercises. The supported baseline is the bundled Python standard library, not arbitrary third-party package installation.

### C++ and Java (free, browser-local)

Next dev/build publishes pinned @live-codes/clang-wasm 0.3.0 (~29 MB compressed) and @live-codes/java-wasm 0.1.0 (~8 MB) under /runtime/cpp/ and /runtime/java/. The workers load only when selected. No remote API, account, key or additional server is needed. The browser needs WebAssembly, Web Workers, and for Java, WasmGC. First-load/compile times depend on the device. C++ uses Clang 22 with libc++/WASI and GNU C++17 mode; it is not GCC/Linux (use standard headers, not bits/stdc++.h or POSIX-only APIs). Java compiles the source file matching the public class name with javac and TeaVM; its standard library is a subset of the desktop JDK. Use a top-level class with public static void main(String[] args), java.util collections and stdin/stdout. Main is preferred when multiple entry points exist. C++ requires explicit returns from non-void functions other than main; this WASI build does not support C++ exceptions (use error codes or explicit validation). JNI, arbitrary dependencies and full JVM behavior are not supported. A known TeaVM compiler bug traps on primitive array clone(); use java.util.Arrays.copyOf(array, array.length) instead (verified in Chromium).

Both runners have 90-second cold-load and 30-second compile/run timeouts; worker termination and retry discard a failed runtime. C++ caps guest memory at 256 MiB and combined output at 80 KiB; Java console writes are capped before buffering and the file shim's fetch is restricted to fixed same-origin runtime assets. Java's WASM GC heap is browser-managed, not a hard memory isolation boundary. Only execute learner-controlled code. Native worker assets carry license and corresponding-source notices. HTTP caching may be used for immutable vendor assets; wrapper scripts should not be cached across deployments. Test on current Chromium and other targeted browsers before rollout, including slow devices. Run `AG_TEST_ORIGIN=http://127.0.0.1:3000 CHROMIUM_PATH=/path/to/chromium node scripts/native-browser.mjs` against a production build. No call to /api/execute is expected. Run the native course corpus with the same environment using `node --experimental-strip-types scripts/native-lesson-browser.mjs`. Compiler and runtime errors are distinguished and a failed worker is reset before retry.

**Protected Vercel previews:** A preview's static compiler assets also require the existing browser session. Without this session Vercel can redirect a manifest or WASM request to SSO, which appears in the worker as “Failed to fetch”. Both compiler workers use an exact GET-only asset allowlist, same-origin browser credentials and redirect rejection. Never disable deployment protection or put a bypass token into the client. Sign in to the preview and reload if your session expired. Run the authenticated-download regression with `AG_TEST_ORIGIN=http://127.0.0.1:3000 CHROMIUM_PATH=/path/to/chromium node scripts/protected-runtime-browser.mjs` against a locally running production build. The proxy requires a real browser session cookie on every native runtime asset and fails if any asset request omits it.


### Optional remote C++ and Java API (operator setup — not used by editors)

If a separate operator integration calls /api/execute, configured=false means because the HTTPS URL, API token or explicit gateway readiness flag is missing or invalid. Vercel alone cannot provide a native isolated judge. No paid service is required for development; the cheapest operational path is an already available **dedicated Linux VM** (or a free-tier VM if it supports the upstream isolation requirements). Start with one worker, a bounded queue and a small number of invited learners. Storage, CPU and transfer limits vary by provider. Do not deploy untrusted code on your personal laptop, on the app's database host, or in a shared Vercel function.

1. Use the official [Judge0 CE releases](https://github.com/judge0/judge0/releases) and release-specific installation instructions. Choose a security-maintained version and pin the image digest. Do not use floating latest or versions at/below 1.13.0. See [the upstream advisory](https://github.com/judge0/judge0/security/advisories/GHSA-q7vg-26pg-v5hr) and review any newer advisories before deployment. Follow the release requirements for Linux, Docker Compose, cgroups, and isolation. Provision dedicated, disposable infrastructure with no app DB, deployment credentials, host mounts or cloud metadata access for jobs. Never expose the raw Judge0 port.
2. Configure Judge0 authentication using its documented X-Auth-Token mechanism. Generate a real random token on the operator machine and store it only in secrets (e.g. `openssl rand -hex 32`, never paste it in chat). Reverse proxy the authenticated endpoint over HTTPS. At the service and network levels enforce network-disabled jobs, CPU/wall/memory/process/file quotas, TTL cleanup, queue depth and a hard concurrency cap. Prevent access to internal services, metadata and the internet from jobs. Require TLS and authentication for every Judge0 request including polling. Verify the sandbox's compiler images and language list through its authenticated /languages endpoint. The app allowlist expects C++ ID 54 and Java ID 62. Adjust only after verifying your install; Python does not use Judge0.
3. Protect the app's /api/execute route via an authenticated or invite-only access policy and distributed per-user/IP quotas, body limits and concurrency controls (e.g. at a gateway you already operate). Origin checks are only CSRF mitigation and the in-process rate limit is not a production distributed quota. Test that direct access to the judge without its token fails. Set server-only deployment variables in the existing Vercel project, scoped to Preview first:
   - `JUDGE0_URL` — actual HTTPS base URL of the judge (no token in URL).
   - `JUDGE0_AUTH_TOKEN` — matching operator-generated credential.
   - `APP_ORIGIN` — exact staging site origin, no trailing slash; use the production origin only for Production.
   - `EXECUTION_PUBLIC_GUARD_CONFIGURED=true` — only after all safeguards above pass.
4. Redeploy. GET /api/execute should return configured=true (configuration only, not a connectivity probe). Using an authenticated integration, submit C++ and Java programs that read 21 from stdin and print 42. Then test an invalid compile, timeout, excessive output and denied job networking, along with repeated submissions and queue saturation. Check logs for operational metadata only; set a short source retention policy. Disable the flag immediately if limits or isolation fail. Never use an anonymous public judge endpoint or expose the token to clients.

Automated coverage: `node --test tests/execute-route.mjs tests/native-execution.mjs tests/pyodide.mjs tests/hundred.mjs` checks API validation, mocked C++/Java request and result mapping, trusted local compiler fixtures, actual Python worker and JavaScript QuickJS tests. A successful mocked test is not proof of live Judge0 isolation. Use the above staging checks before enabling learners' remote execution.

The route requests 2 CPU seconds, 5 wall seconds, 256 MiB of memory, 64 KiB file size and no network. Request, source, stdin and upstream response limits are 56, 40, 8 and 128 KiB. Each decoded output stream is clipped after 10,000 characters. Use a hosting plan that permits the 30-second API budget. A successful student-side evaluation is feedback only. Never use workspace progress as a trusted grade.

## Billing (Razorpay INR, optional Dodo USD)

Paid plans are defined in `src/app/billing-plans.ts` (Free ₹0, Sprint ₹499
one-time/45 days, Annual ₹1,999/year subscription, Founding Lifetime ₹3,999
one-time). Public pages: `/pricing`, `/terms`, `/privacy`, `/refund-policy`,
`/contact`; checkout UI: `/payments`. Apply `migrations/0002_billing.sql`
(`subscriptions`, `webhook_events`) before enabling.

| Env var | Purpose |
| --- | --- |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay API keys (test keys first). Without them `/api/checkout` answers `{configured:false}` / 503 and the UI shows the launch-soon notice. |
| `RAZORPAY_WEBHOOK_SECRET` | Secret for the webhook at `/api/webhooks/razorpay` (subscribe it to subscription + payment events). |
| `RAZORPAY_PLAN_ANNUAL` | Razorpay subscription plan id for the Annual plan, created in the dashboard. One-time plans use orders, so they need no plan ids. |
| `DODO_API_KEY`, `DODO_WEBHOOK_SECRET` | Only when USD checkout is enabled; webhook at `/api/webhooks/dodo`. |
| `DODO_PRODUCT_SPRINT`, `DODO_PRODUCT_ANNUAL`, `DODO_PRODUCT_LIFETIME` | Dodo product ids per plan. |

Flow: signed-in user → `POST /api/checkout` → Razorpay hosted modal →
`POST /api/razorpay/verify` (HMAC-checked) activates the row; the webhook
reconciles renewals/cancellations idempotently via `webhook_events`.
Redelivered webhooks are no-ops. Never log secrets; rotate the webhook
secret if it leaks. Verify with `GET /api/checkout` returning
`{"razorpay":true,...}` and a test-mode payment end to end before setting
live keys. `tests/billing.mjs` covers signature verification and fail-closed
behaviour without a live provider.

## Verification

Install Python 3, g++ with C++17 support and a full JDK with java and javac on PATH for native fixture checks. Tests compile trusted repository examples only. Review skipped tests, especially when a toolchain is missing.

```sh
npm run lint
npm run typecheck
npm run test:studio
npm test
npm run build
npm run test:browser
npm run test:browser -- --patterns
```

The browser script starts its own preview service on 127.0.0.1:3248. For the optional database check, export DATABASE_URL for a fresh disposable database in two shells. In the first shell run the production build with the following command.

```sh
APP_ORIGIN=http://127.0.0.1:3101 npm start -- -H 127.0.0.1 -p 3101
```

In the other shell run the integration test. It applies the migration twice and inserts temporary account sessions directly. It leaves test guest data in the disposable database.

```sh
AG_TEST_ORIGIN=http://127.0.0.1:3101 node --test tests/storage-integration.mjs
```

## Release and rollback

Review THIRD-PARTY-NOTICES.md and permissions before distributing the snapshots. Deploy the tested commit and lockfile on a staging Node service. Apply the additive migration before enabling accounts. Test the routes in README.md with and without each optional service, including mobile and reduced motion. Check /api/health and /api/work separately. The existing health endpoint probes PostgreSQL and returns 500 in database-free preview. Use / for liveness there. Verify the OAuth flow and real remote execution on the configured staging service. Monitor 4xx/5xx rates, sandbox latency, account write failures and database load. Restrict telemetry to operational metadata. For rollback, disable remote execution and return to the prior app revision while retaining the additive tables. Restore a backup only through a reviewed database recovery procedure.

### Homepage visuals and navigation

The shadcn registry configuration is in `components.json`. Components resolve through `@/components`, with Tailwind v4 in `src/app/globals.css` and class merging in `@/lib/utils`. The app uses its own theme toggle for the Tailwind dark variant. No remote assets or credentials are required for the homepage effects.

Run `npm run build` then `npm run test:browser -- --appearance` for the floating bar and background. The regular browser suite is `npm run test:browser`. Open `/floating-navbar` for the original Home, About and Contact demo. Scroll down, then back up above 5% scroll progress to reveal the bar. Login leads to My Learning. In guest mode the account section explains whether GitHub sign-in is configured.

The homepage loads the perspective renderer separately. WebGL2 with floating-point render targets enables pointer waves. Reduced motion and unsupported browsers get a static grid. The decorative background has a separate pause button from the algorithm player.

The production build first runs `npm run test:packs`. It checks the examples, event references, seek behavior, and seeded independent oracles. Use Node 24 and install development dependencies for builds. Run the two browser suites sequentially because they share port 3248.

