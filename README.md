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

## Run locally

Requires Node.js 20 or newer. In this directory:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For a production build, use `npm run build && npm start`.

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
| GET | `/api/requests` | Signed in | Creator: owned requests; Reviewer: non-draft requests |
| POST | `/api/requests` | Creator | Create draft with `{title,description}` (201) |
| GET | `/api/requests/:id` | Owner or Reviewer (if submitted) | Request details |
| POST | `/api/requests/:id/submit` | Owner Creator | Draft → Submitted |
| POST | `/api/requests/:id/approve` | Reviewer | Submitted → Approved |
| POST | `/api/requests/:id/reject` | Reviewer | Submitted → Rejected |
| POST | `/api/requests/:id/cancel` | Owner Creator | Draft/Submitted/Rejected → Cancelled |

Missing/invalid payloads return 400, unauthenticated access 401, wrong role 403, absent or non-owned request 404, and invalid transitions 409. Reviewers cannot read requests that have never been submitted, including cancelled drafts.

## Workflow and security

`validateTransition` contains one transition table. Service operations enforce role and ownership before applying it. Creator reads of someone else's request return 404 to avoid exposing its existence. The server derives identity and role exclusively from a signed, expiring HTTP-only, SameSite=Strict cookie. State-changing routes reject a mismatched Origin when supplied. Creation and login payloads use strict Zod schemas; whitespace is trimmed; title is required and limited to 120 characters, and description is required and limited to 5000 characters. The PRD says cancellation is allowed as long as a request is not Approved, so Rejected can also be cancelled. Approved and Cancelled are terminal states. Requests never submitted are hidden from reviewers, even by ID.

## Verification

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Tests cover validation, creation, draft submission, approval, rejection, cancellation, invalid transitions, wrong-role actions, ownership isolation, reviewer queue filtering, credential rejection, and cookie tampering.

## Assumptions and limitations

Storage is a process-local Map and resets when the server restarts. Multiple server instances or serverless workers do not share data; use a persistent database with transactional state changes for deployment. The two demo users are fixed and there is no registration, password reset, audit log, or configurable permissions. Session signing is suitable for this local assignment, but the demo passwords are intentionally published here. For production, use a real identity provider, persistent sessions, CSRF strategy appropriate to the deployment, and rate limiting. The repository is local; publishing to a public GitHub repository requires a remote and is outside this local deliverable.
