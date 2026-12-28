# Running and deploying Algoground

## Baseline

Use Node 24 and npm. Install with `npm ci`, then `npm run dev`. For a production check run `npm run build` followed by `npm start`. This project needs a Node server for API routes and a browser capable of Web Workers and WebAssembly. Serve the generated worker and static files from the same deployment. The build does not run migrations.

An empty environment runs a browser-local preview. All three optional services are server-side. Never put credentials in NEXT_PUBLIC variables, source code, editor examples or build logs. Use untracked .env.local in development and a server secret manager in production.

| Setting | Use |
| --- | --- |
| DATABASE_URL | PostgreSQL connection for guest activity and accounts. Use the provider's verified TLS configuration and an application role with only the required table privileges. |
| APP_ORIGIN | Exact public origin, e.g. https://learn.example.org without a trailing slash. Required for OAuth. Also used for write and execution origin checks behind a proxy. |
| GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET | OAuth app credentials. Configure the callback as APP_ORIGIN followed by /api/auth. |
| JUDGE0_URL | HTTPS base URL of a dedicated isolated Judge0 CE service. No credentials, query parameters or fragments in the URL. |
| JUDGE0_AUTH_TOKEN | Sent to the worker service as X-Auth-Token when supplied. |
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

Python, C++ and Java require an independently administered sandbox. The application does not invoke native compilers on learner code. Before enabling remote runs:

1. Deploy a patched, isolated service on separate infrastructure. Restrict its API to authenticated calls from the application and disable outbound network access from jobs, cloud metadata access and host mounts. Use disposable filesystems, process and resource quotas, cleanup and bounded queue depth. Keep application credentials and databases inaccessible to jobs.
2. Check that language IDs 71, 54 and 62 correspond to Python, C++ and Java. Adjust the allowlist in src/app/api/execute/route.ts for other installs. Verify the asynchronous base64 submission and polling API. Configure maximum job limits at the service as well as in the request.
3. Protect /api/execute at the gateway with access controls, distributed identity and IP quotas, concurrency limits and body limits. The 15 requests per minute per instance check alone is insufficient. Set the URL and token, then enable the guard flag only after checking those controls.
4. On staging run a small example in each language, a compile error and a timed-out job. Verify the service cleans up. Check Evaluate with the original template entry point. Turning off the guard disables remote execution.

Judge0 CE quickstart (operator machine): clone https://github.com/judge0/judge0 and run `docker compose up -d` (services: server + worker from `judge0/judge0:latest`, PostgreSQL 16.2, Redis 7.2.4). Put the server behind TLS — the route accepts only https `JUDGE0_URL` values — and harden the worker per the upstream deployment docs (isolated mode, quotas, no host mounts) before exposing it. Then set `JUDGE0_URL` to the server base (for example `https://sandbox.example/`), `JUDGE0_AUTH_TOKEN` if your deployment uses one, and `EXECUTION_PUBLIC_GUARD_CONFIGURED=true` only after the gateway controls above. Verify with `GET /api/execute` returning `{"configured":true}` and a C++ run in the workbench. `tests/execute-route.mjs` exercises this route against a mock Judge0, so the contract stays checked without a live service.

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
