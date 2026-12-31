# TristanTrommer

The personal site at tristantrommer.com: one Next.js 16 page (plus the legal pages) on Cloudflare Workers via OpenNext, with Sentry, a Turnstile-protected contact form that sends through the Worker's `SEND_EMAIL` binding, the Medium feed as the blog and Zaraz for consent.

`README.md` is the GitHub profile page of this account, not documentation: keep repository notes out of it.

## Validation

Run before you finish (CI runs the same four):

- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`.
- `npm run cf:build` after a change to config, routing or dependencies. CI builds only when it deploys, and `next build` type-checks through TypeScript 6 (`npm run typecheck:ts6` is the quick parity check).

Never run as a check: `cf:deploy*` or `wrangler deploy` (they ship), `wrangler secret put`, and `npm run format` (it rewrites the whole repository; format what you changed with `npx prettier --write <files>`).

## CI and deploys

- GitHub Actions (`.github/workflows/web.yml`) is the only deploy path: `preview` → preview.tristantrommer.com, `main` → tristantrommer.com, promoted by fast-forwarding `main` to `preview`. A `main` run skips the checks for a commit that already passed on `preview`, so a promotion must be a pure fast-forward. Pull requests into `preview` run the checks and never deploy. The checks and the deploy are separate jobs, each with its own time limit: a failed one is re-run alone ("Re-run failed jobs"), and a job past its limit is cancelled mid-step ("The operation was canceled").
- The secrets and variables CI needs are listed at the top of `web.yml`. `EMAIL_DOMAIN` and `TURNSTILE_SECRET` are Worker secrets in Cloudflare. `NEXT_PUBLIC_*` values are inlined at build time, so they come from the workflow, not from `wrangler.jsonc`.
- Dependabot opens weekly grouped PRs against `preview` after a 7-day cooldown; `.npmrc` holds updates by hand to the same. npm 12 runs only the install scripts `allowScripts` in `package.json` permits.

## Tooling traps (do not undo)

- `typescript` is the TS 6 alias (`@typescript/typescript6`) that `next build` uses; `tsc` is TS 7 (`@typescript/native`). Keep both.
- `eslint` stays at `^9`: the react, import and jsx-a11y plugins of `eslint-config-next` don't support 10. `next` and `eslint-config-next` are pinned exactly and move together.
- The incremental cache is R2 behind OpenNext's regional cache (`open-next.config.ts`), because the home page revalidates daily (`app/page.tsx`: the Medium feed, and how long a present role has lasted): the read-only static-assets cache could not keep the new page. OpenNext's in-memory queue asks for it through the Worker's binding to itself, `WORKER_SELF_REFERENCE`: without it the page never changes between deploys.
- `next.config.ts` aliases `@sentry/nextjs` to its Workers build on the server; Next would otherwise bundle the Node SDK into the Worker.
- `helper/sentry-options.ts` is shared by browser, server and edge. Its `dataCollection` keeps Sentry 11 from sending request bodies (the contact form's name, email and message), cookies and user info; don't drop it.
- `typecheck` runs `next typegen` first: `next-env.d.ts` is gitignored and declares the image imports.

## Code rules

- The page is server components; only the header, the contact form and `Motion` are not. A section is a `Section` with an `id`, listed in `components/header.tsx`. `tests/components/page.test.tsx` holds every link into the page to a place that exists.
- `data/career.ts` is the one list of roles: the trace, the Experience section and the time axis (`helper/timeline.ts`) read it. The axis runs from the first role to the current month, so never type a duration or a position.
- A company's colour (`--zalando`, …) means the company and nothing else. Other colours are the tokens of `app/globals.css`, for light and dark.
- `data/career.ts` says what LinkedIn says, word for word, and so do the texts in `components/about.tsx` and `components/projects.tsx`: change both sides together.
- The motion is `helper/motion`, loaded after the page: `particles.ts` draws one set of particles in WebGL that takes one shape after another (`shapes.ts`; the shader in `shaders.ts` places them), `effects.ts` answers the scroll and the pointer. It finds its elements by `data-*` attributes, reads their places in every frame and never holds content: the page is complete without JavaScript, without WebGL (`data-particles="off"`) and with reduced motion (`"still"`), and an anchor lands where it should. Look at all three after a change.
- The pointer stirs the particles and never pushes them away: a push opens a hole in the face.
- `public/llms.txt` repeats the page's text by hand: change both together. `public/opengraph-*.webp` are pictures of the page itself: raise their `?v=` in `app/layout.tsx` with a new one.
- What a visitor types reaches the contact emails as text only (`escapeHtml` in `actions/email.ts`); one of them goes to an address the visitor chose.

## Tests

- Vitest with jsdom and Testing Library: logic in `tests/unit`, rendered components in `tests/components`, fixtures in `tests/fixtures`.
- Mock what leaves the page: `fetch` (`vi.stubGlobal`), the server actions, `@opennextjs/cloudflare` and `react-turnstile`. Environment variables go through `vi.stubEnv`; the config restores both after each test.
