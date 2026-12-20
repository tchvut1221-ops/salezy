# Critical routes: production check after every deploy

Walk this list against the live site (`https://salezy.vercel.app`, not a
preview) after every production deploy, signed out. Built from the app's
routes on 2026-12-20 (`next build` lists 22 routes plus the proxy).

"Current" means the response comes from the new deployment, not an older
one: every HTML page carries the build id of the new deployment (the
`"b":"<id>"` value in the page's flight data), the same id on every page
and different from the id recorded before the deploy. For an image or a
manifest, which carries no build id, the response's `Age` header must be
shorter than the time since the deployment finished.

## Public pages: 200

| Route | Expected |
|---|---|
| `/` | 200, landing page |
| `/login` | 200, email step |
| `/privacy` | 200 |
| `/terms` | 200 |
| `/dpa` | 200 |
| `/accessibility` | 200 |

## Metadata and assets: 200

| Route | Expected |
|---|---|
| `/manifest.webmanifest` | 200, `application/manifest+json` |
| `/favicon.ico` | 200, image |
| `/icon-192` | 200, `image/png` |
| `/icon-512` | 200, `image/png` |
| `/apple-icon` | 200, `image/png` |
| `/opengraph-image` | 200, `image/png` |

## Inngest endpoint: 401

| Route | Expected |
|---|---|
| `/api/inngest` (GET only) | 401 from the Inngest SDK, unsigned GET refused |

With the signing key set in production, the Inngest SDK refuses any GET
that Inngest has not signed. The response is `{"message":"Unauthorized"}`
with the header `X-Inngest-Sdk-Handled: true`, which shows the SDK itself
answered. So 401 is the healthy answer, and 200 was the wrong expectation
(the first walk, 2026-12-20, expected 200). A 401 only proves the endpoint
is up and protected, not that Inngest can still reach it: after a deploy,
also check the app's sync status in the Inngest dashboard.

Never send anything but GET to `/api/inngest`: a PUT re-registers the
functions with Inngest.

## Protected pages, signed out: 307 to /login

The proxy (`lib/supabase/middleware.ts`, `PROTECTED_PREFIXES`) sends a
signed-out visitor to `/login`. A 200 here, signed out, is a failure.

| Route | Expected |
|---|---|
| `/dashboard` | 307 to `/login`, then 200 |
| `/upload` | 307 to `/login`, then 200 |
| `/patterns` | 307 to `/login`, then 200 |
| `/analysis/00000000-0000-0000-0000-000000000000` | 307 to `/login`, then 200 |

## Protected APIs, signed out: 401

| Route | Expected |
|---|---|
| `/api/analytics` (GET) | 401 |
| `/api/patterns` (GET) | 401 |

## Not found: 404

| Route | Expected |
|---|---|
| `/this-route-does-not-exist` | 404, the app's own not-found page |

## Never call in a check

`POST /api/auth/send-otp` sends a real email, `POST /api/auth/verify-otp`
counts against the OTP rate limit, and `/auth/callback` is part of the
sign-in flow. They stay out of the walk.

## Browser check at mobile width

In a real browser at 390 px, signed out. This is the check that matters
most after a Next upgrade: the proxy's CSP nonce depends on Next
internals (see `proxy.ts`), and if it broke, pages would stop responding
site-wide in a way neither curl nor `next build` can show.

1. Open `/`. Confirm the page renders with content and no empty block
   (scroll it through first: sections reveal on scroll), no broken image,
   and an empty console: no hydration error, no CSP violation. Every
   inline script should carry a `nonce`, and links should carry React's
   `__reactProps$` keys, which shows hydration happened.
2. Click the main call to action ("התחל בחינם"). It must reach `/login`
   through the client-side router: a value set on `window` before the
   click is still there after it.
3. Open a protected route (`/dashboard`) as a fresh page load. It must
   redirect to `/login`, the login page must render, and its email input
   must accept typing. Do not submit it: that sends a real email.

## Inngest after a deploy

The 401 above does not prove Inngest can reach the endpoint. In the
Inngest dashboard, check the app's sync status after the deploy and that
no sync or run has failed since the deploy finished. Never trigger a real
analysis to test this. The Inngest app is not linked to Vercel (its app
page shows no Vercel project), so a deploy does not resync it: a deploy
that adds an Inngest function or changes one's id, trigger or options
needs a manual resync, and that is the owner's decision.
