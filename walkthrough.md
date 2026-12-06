# Security Summary

## Scope and Secret Exposure Findings

- **Reviewed Files**: `firebase-applet-config.json`, `.gitignore`, `.env.example`, `vite.config.ts`, `server.ts`, `package.json`, `src/middleware/auth.ts`, `src/lib/firebase.ts`, `src/lib/firebase-admin.ts`, `src/lib/workspaceApi.ts`, `src/lib/utils.ts`, `src/db/index.ts`, `src/db/drizzle.config.ts`, `src/db/users.ts`, `src/db/auditRepository.ts`, `src/api/mockRouter.ts`, `src/components/AuditAndDocsView.tsx`, `src/components/PassportDrillDownModal.tsx`, `src/components/OperationalTabs.tsx`, `index.html`.
- **Git History Limitation**: No `.git` repository directory or `.env` file exists on disk in this runtime workspace, so prior remote Git commit history could not be inspected from here.

### Key & Credential Audit

1. **Public Firebase Web API Key (`firebase-applet-config.json` line 4) — Status: Needs Follow-Up**
   - `firebase-applet-config.json` contains a Firebase Web API key (line 4) and a public OAuth Client ID (line 9), with **no** `client_secret`, **no** service-account private key, and **no** database credentials.
   - Firebase Web API keys are public by design so the browser SDK (`src/lib/firebase.ts`) can identify the Firebase project, which is why automated Git secret scanners flag their prefix automatically.
   - **Required external action**: In Google Cloud Console for project `gen-lang-client-0973257214`, restrict this Web API key by **HTTP Referrers** (only your production domain and localhost dev origin) and **API restrictions** (only Identity Toolkit / Firebase Auth / Token Service APIs). Additionally, verify your remote Git commit history to confirm `.env`, database passwords, or `GEMINI_API_KEY` were never committed in an earlier commit — if any `.env` or server secret was ever pushed, rotate those credentials immediately.

2. **Vite Client Bundle Env Inlining (`vite.config.ts` lines 4–12) — Status: Fixed**
   - `vite.config.ts` previously loaded `.env` and defined `'process.env.GEMINI_API_KEY'` for client builds. Even though no client file referenced `GEMINI_API_KEY`, this configuration risked exposing a server secret if referenced on the client.
   - **Fix**: Removed `loadEnv` and the `define` block from `vite.config.ts`.

3. **Database, Auth, and Workspace Token Boundaries — Status: Verified**
   - Cloud SQL credentials (`SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`) are referenced solely via server-side `process.env` (`src/db/index.ts`, `src/db/drizzle.config.ts`) and `.env.example` holds only empty placeholders.
   - `.gitignore` excludes `.env*` while preserving `.env.example`.
   - Protected `/api/audit/*` endpoints verify Firebase ID tokens server-side (`src/middleware/auth.ts`), use parameterized Drizzle ORM queries (`src/db/auditRepository.ts`), and scope history reads strictly by `users.uid`.
   - Google Workspace OAuth access tokens are stored strictly in JavaScript memory (`src/lib/firebase.ts`), never in `localStorage` or `sessionStorage`, and never with any client secret.

### Code & Dependency Hardening

4. **Server Error Sanitization & HTTP Headers (`server.ts`) — Status: Fixed**
   - Catch blocks in `/api/audit/history`, `/api/audit/exports`, and `/api/audit/annotations` previously forwarded `error.message` in HTTP 500 JSON responses.
   - **Fix**: Errors are now logged server-side only (`console.error`), while clients receive static generic error messages. Also disabled `x-powered-by` and added `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`.

5. **External Link Scheme Validation (`src/lib/utils.ts`, `src/components/AuditAndDocsView.tsx`, `src/components/PassportDrillDownModal.tsx`, `src/components/OperationalTabs.tsx`) — Status: Fixed**
   - Dynamic external URLs rendered in `<a>` elements (Drive `webViewLink`, Cloud SQL `externalUrl`, status links, and source URLs) are now validated through `toSafeExternalUrl()` to allow only `https:` links and reject unsafe schemes.

6. **Dependency Security Upgrades (`package.json`) — Status: Fixed**
   - Upgraded `express` (`^5.3.0`, updating transitive `proxy-addr` to `2.0.8` and `body-parser`), `@types/express` (`^5.0.6`), and `vite` (`^6.4.6`).

---

## PoC Verification

1. **Client Bundle Secret Boundary (`vite.config.ts`)**
   - Inspected `vite.config.ts` and ran `npm run build` (`vite build`) after removing `loadEnv` and the `define` entry for `GEMINI_API_KEY`.
   - Verified no `GEMINI_API_KEY` or SQL credential references appear in client bundle code under `src/` or `dist/`.

2. **Server Auth, Access Scoping & Error Handling (`server.ts`, `src/middleware/auth.ts`)**
   - Checked unauthenticated requests to `GET /api/audit/history` and `POST /api/audit/exports` without a Bearer token: the server rejects requests with HTTP `401` before reaching database handlers.
   - Verified HTTP `500` catch paths in `server.ts` return static generic messages (`Failed to load audit history`, `Failed to record audit export`, `Failed to save annotation`) and emit no raw database or stack strings.
   - Verified security response headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and no `X-Powered-By`).

3. **External URL Sanitization (`src/lib/utils.ts` and UI components)**
   - Traced `toSafeExternalUrl()` against `https://` URLs (returns normalized HTTPS URL) and non-HTTPS schemes (`javascript:`, `data:`, empty, or malformed strings — returns `null` so no `<a>` link is rendered).

4. **Type Check, Build, and Runtime Verification**
   - Verified `tsc --noEmit` and `vite build` complete cleanly after all security patches and dependency upgrades (`express@5.3.0`, `vite@6.4.6`, `proxy-addr@2.0.8`).
