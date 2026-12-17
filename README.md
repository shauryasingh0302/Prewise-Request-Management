# Prewise Request Management

A full-stack internal request management app with separate Creator and Reviewer workspaces, backed by Next.js Route Handlers. The server owns all role, ownership, and transition decisions.

## Features

- Creators create drafts, view their own requests, submit drafts, and cancel before approval.
- Reviewers see submitted and previously reviewed requests and approve or reject submissions.
- Searchable status-filtered request tables, counts, details, progress indicator, confirmations, responsive navigation, accessible forms, notifications, and empty/loading states.
- Dates use a fixed UTC display so server rendering and browser hydration match.
- Backend Zod validation, structured errors, signed HTTP-only demo sessions, role checks, and owner checks.

## Stack and structure

Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui style components using Radix primitives, Zod, Vitest. No database or external service.

```
src/
  app/
    (workspace)/                 Protected dashboard, list, new, detail pages
    api/auth/                    Login, logout, current user
    api/requests/                Collection, item, and action handlers
    login/                       Demo login
  components/                    Dashboard, forms, detail, shell, reusable UI
    ui/                         Button and Alert Dialog primitives
  lib/
    auth.ts                      Signed cookie and demo account resolution
    http.ts                      API parsing, response, error, origin helpers
    service.ts                   Access checks and request operations
    store.ts                     Process-local Map and demo users
    workflow.ts                  Central transition table and validation
    validation.ts                Zod input schemas
    types.ts                     Domain types
```

## Setup and run locally

Prerequisites: Node.js 20 or newer and npm. No database, API key, or paid service is required.

From the project directory (`C:\Users\shaur\Desktop\Prewise` on this machine):

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), select a demo account on the login page, and sign in. A Creator can save a draft and submit it; sign out and use the Reviewer account to approve or reject it. Request data lives in the running server process and disappears when that process restarts.

For a local production-mode run, stop the dev server and run:

```bash
npm run build
npm start
```

The production build uses `.next-build` and development uses `.next`, so building while a dev server is running does not overwrite its compiled files. Both commands serve port 3000 by default.

### Deploy on Render

Create a **Web Service** (this app has server-rendered pages and API routes). In the service's **Settings**, use:

| Setting | Value |
| --- | --- |
| Build Command | `npm ci && npm run build` (`.npmrc` includes build-time dev dependencies) |
| Start Command | `npm start` |
| Environment variable `NODE_ENV` | `production` |
| Environment variable `SESSION_SECRET` | A long random secret shared by all instances |

Render supplies `RENDER_EXTERNAL_URL` automatically. The API accepts that exact public origin for state-changing requests even though the app receives internal HTTP from Render's proxy. For a custom domain, set `APP_ORIGIN` to its exact origin (for example, `https://requests.example.com`). Session cookies use the forwarded HTTPS protocol.

Render supplies `PORT`; `npm start` runs the built Next.js server on `0.0.0.0` and uses that port. Do not use `npm run dev` as the Start Command: development mode compiles requests at runtime and can exceed a small instance's memory limit. Save the settings and deploy the latest commit from the connected branch. Check the runtime logs for `next start` and `Ready` before opening the service URL.

The process-local request store resets on redeploy, restart, or instance replacement. This assignment's storage choice is suitable for a demo, not durable hosting.

Optional `.env.local` settings:

```text
SESSION_SECRET=<long random secret>
DEMO_CREATOR_PASSWORD=Creator123!
DEMO_REVIEWER_PASSWORD=Reviewer123!
```

Set `SESSION_SECRET` in a persistent deployment. Without it, the local demo generates a private `.prewise-session-secret` file so separate Next.js route bundles can validate the same cookie. Keep that file private; it is gitignored. A read-only or multi-instance deployment must supply a shared `SESSION_SECRET`. The sample passwords shown below are intended only for local evaluation; change them before exposing a deployment.

## Demo credentials

| Role | Email | Default password |
| --- | --- | --- |
| Creator | creator@example.com | Creator123! |
| Reviewer | reviewer@example.com | Reviewer123! |

The login page offers buttons that fill these credentials.

## API

All successful responses use `{ "data": ... }`; errors use `{ "error": { "code": "...", "message": "...", "details": ... } }`. All endpoints return JSON. Mutations require the signed session cookie. Request creation and login require `Content-Type: application/json`.

| Method | Endpoint | Access | Result |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Public | Sign in with `{email,password}`; set session cookie |
| POST | `/api/auth/logout` | Any | Clear cookie |
| GET | `/api/auth/me` | Signed in | Current user |
| GET | `/api/requests` | Signed in | Creator: owned requests; Reviewer: requests that were submitted |
| POST | `/api/requests` | Creator | Create draft with `{title,description}` (201) |
| GET | `/api/requests/:id` | Owner or Reviewer (if submitted) | Request details |
| POST | `/api/requests/:id/submit` | Owner Creator | Draft → Submitted |
| POST | `/api/requests/:id/approve` | Reviewer | Submitted → Approved |
| POST | `/api/requests/:id/reject` | Reviewer | Submitted → Rejected |
| POST | `/api/requests/:id/cancel` | Owner Creator | Draft/Submitted/Rejected → Cancelled |

Missing/invalid payloads return 400, unauthenticated access 401, wrong role 403, absent or non-owned request 404, and invalid transitions 409. Reviewers cannot read requests that have never been submitted, including cancelled drafts.

## Workflow and security

`validateTransition` contains one transition table. Service operations enforce role and ownership before applying it. Creator reads of someone else's request return 404 to avoid exposing its existence. The server derives identity and role exclusively from a signed, expiring HTTP-only, SameSite=Strict cookie. State-changing routes reject an Origin that differs from the request host or a configured public origin. Creation and login payloads use strict Zod schemas; whitespace is trimmed; title is required and limited to 120 characters, and description is required and limited to 5000 characters. The PRD says cancellation is allowed as long as a request is not Approved, so Rejected can also be cancelled. Approved and Cancelled are terminal states. Requests never submitted are hidden from reviewers, even by ID.

## Verification

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Tests cover validation, creation, draft submission, approval, rejection, cancellation, invalid transitions, wrong-role actions, ownership isolation, reviewer queue filtering, credential rejection, and cookie tampering.

## Design decisions

| Decision | Reason and tradeoff |
| --- | --- |
| One transition table in `workflow.ts` | Every status change follows the same role and source-status rules; unsupported transitions return a 409 error. |
| Service layer between API and storage | Route handlers parse requests and translate errors, while services enforce ownership and workflow rules. |
| Process-local `Map` | Meets the assignment's no-infrastructure requirement and makes setup immediate. It has no persistence or cross-process consistency. |
| Signed, expiring HTTP-only cookie | The server resolves the user and role without trusting client-supplied role fields. The local secret is shared across separately bundled routes via a gitignored file. |
| Strict Zod schemas and structured errors | Unknown creation/login fields are rejected, and clients receive consistent codes, messages, and validation details. |
| Server-rendered pages with client interactions | Initial lists and details load with server access checks; client components handle filters, forms, actions, and notifications. UTC date formatting prevents hydration differences. |
| Entire request row opens details | The row supports pointer clicks and Enter/Space keyboard activation; the arrow indicates the destination. |

## Assumptions and limitations

- A request starts as Draft. The PRD does not define draft editing, so request details are immutable after creation. Rejected requests may be cancelled because the PRD allows cancellation before approval. Approved and Cancelled requests are terminal.
- Reviewers see only requests submitted at least once. Creators see only their own requests. A non-owned or never-submitted request returns 404 to avoid revealing it.
- Storage is a process-local `Map` and resets on restart. Multiple server instances or serverless workers do not share data; use a persistent database and transactional state changes for deployment.
- The two demo users are fixed. There is no registration, password reset, audit log, or configurable permissions. Demo passwords are published for evaluation; change them before exposing a deployment.
- For a real production deployment, use an identity provider, persistent storage and sessions, a deployment-specific CSRF strategy, and rate limiting. Supply the same `SESSION_SECRET` to all instances. The local secret file requires a writable project directory when no environment secret is provided.
- Publishing to a public GitHub repository requires a remote; this directory contains the local implementation.
