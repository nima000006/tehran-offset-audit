# Tehran Offset Audit

A small offline React + TypeScript diagnostic for QA teams checking Tehran time displays in dashboards, reports and appointments. It is **not** a Jalali-date converter. It compares sample *UTC instants* with independently pinned offset expectations, using the browser's built-in Intl. No backend, data collection, API, account or paid service.

## Why

The [IANA timezone database](https://github.com/eggert/tz/blob/main/NEWS) stopped applying summer daylight saving to Iran after 2022. Older timezone data can still display *some* dates an hour ahead; see real reports in [Next.js #47493](https://github.com/vercel/next.js/discussions/47493), [Jellyfin #5497](https://github.com/jellyfin/jellyfin-web/issues/5497), and [Chatwoot #12385](https://github.com/chatwoot/chatwoot/issues/12385). These past reports are motivation, not claims the current releases remain affected. Ordinary zone converters normally return the installed database's answer; this lab checks a fixed reference, including negative controls.

## Run

Node 24+ and npm. Run `npm ci && npm run dev` in a checkout; open the local URL printed by Vite. For offline use, run `npm run build` once and open `dist/tehran-offset-audit.html` directly (all code and style inline). No network requests needed to use the demo; optional reference links go to GitHub when followed.

- **Actual browser Intl:** reads its Asia/Tehran timezone offset for each of eight fixed instants. Unknown output is separated from a passing result.
- **Simulate stale DST:** a hand-written mock with old summer offset on three post-2022 summer probes. It is not an actual obsolete tzdata runtime.
- **Simulate fixed offset:** always +03:30; detects why a permanent offset is not a correct historical substitute.
- Switch Persian RTL / English LTR. Download JSON of the active comparison (no personal data).

## Fixture

Dates are Gregorian and offsets are minutes from UTC. Reference: [IANA tzdata NEWS](https://github.com/eggert/tz/blob/main/NEWS) and [Asia rule data](https://github.com/eggert/tz/blob/main/asia), specifically the 2022 final DST transition; fixed probes cover winter/summer 2022, 2023 and 2026. The final 2022 transition is at 2022-09-21T19:30:00Z: preceding second +04:30, transition instant +03:30. The expected constants are not obtained from the runtime under test.

## Tests

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

To use an existing Chromium executable rather than installing one, set `CHROMIUM_EXECUTABLE` to its path. Browser tests require the built single HTML file from `npm run build`. Checks: real Intl, parser & unknown status, simulation negatives, language and responsive table, JSON output and a single HTML run with browser network disabled.

## Scope and limitations

This only checks eight known UTC instants, with a pinned bounded reference. It neither changes system settings nor updates tzdata. A pass is not certification for every time, every timezone, server runtimes, historical records, future law changes, or browser engine. Run the corresponding probes in each runtime you care about; do not blindly add/subtract an hour or force a fixed offset. Dates are Gregorian even in Persian UI. Browser accessibility semantics and layout are included, not an assistive-technology certification. No pricing, financial or customer data; no inference of willingness to pay.

Implementation, documentation and tests developed with AI assistance.

### Verified run (2026-12-30)

Node 24.24.0 (ICU 78.3), npm 11.21.3, React 19.2.3, TypeScript 5.9.3, Vite 7.3.1, Playwright 1.61.0 and Linux Chromium 158.0.8127.0. 28 unit tests and 9 real Chromium tests passed; typecheck and Vite build passed. Actual runtime matched 8/8 probes, stale simulation flagged 3/8, fixed-offset simulation flagged 2/8. Offline single HTML mode passed with no HTTP(S) requests. Layout widths 320/390/1440 CSS pixels passed. Firefox, Safari, physical mobile devices and external/production server timezone databases were not tested.
