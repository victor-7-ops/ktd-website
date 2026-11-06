# 008 Production audit follow-up

Status: Implemented and verified locally. Deployment checks are pending. Scope: November 4, 2026 audit findings. Work from the current master baseline and preserve unrelated local changes. Read the installed Next.js guides before changing framework code. Before finishing each PR-sized implementation, ask Victor to run the standalone thermo-nuclear-code-quality-review skill himself.

## 1. Patch dependencies and establish a runnable baseline

- Review the current production audit and affected ranges. Apply the smallest compatible patched updates for Next.js, sharp, and source-map-js. Review the lockfile diff and avoid forced upgrades.
- From a clean install, run npm run lint, npm run build, and npm audit --omit=dev. Install the Chromium revision expected by the locked Playwright version with npx playwright install chromium. Run npm test and record any existing failures separately.
- Verify the built home page and the generated Open Graph image over HTTP. Exit when the three audited findings are cleared and lint and build pass. Record any newly reported advisories with applicability and remediation.

## 2. Make booking and newsletter work across configurations

- Contact.tsx: always show the booking email. With no usable Formspree ID, make email the primary action and omit the unusable form. With a valid ID, retain validation, duplicate-submit protection, accurate success and error states, and the email fallback.
- Social.tsx: only render the form for a valid HTTPS Mailchimp signup endpoint. Give the email field a visible associated label and remove the self-post fallback. Document both integration settings in .env.example.
- Verify separate configured and unconfigured builds because NEXT_PUBLIC values are resolved at build time. Mock success and failure for Formspree, assert the newsletter action and label, and verify that neither unconfigured form makes a request. Verify real delivery only with authorized test data and endpoints.

## 3. Restore media and music fallbacks

- Media.tsx: use the verified official Huli Na Ba video URL for a clearly labeled playback link. If the URL is unavailable, make the unavailable state explicit and keep this item open until the official URL is supplied.
- AlbumCarousel.tsx: provide an Open in Spotify link wherever a release has a Spotify URL, even if its iframe fails. Enlarge pagination hit areas while preserving the dots and their accessible names.
- spotifyColor.ts: share in-flight lookups and keep successful results. Evict failed or empty responses so subsequent lookups can retry.
- Verify the official video destination, keyboard and touch selection, a usable Spotify link with a blocked embed, and a failed artwork lookup followed by a successful retry.

## 4. Make hero motion controllable and enforce the release checks

- Hero.tsx: add an accessible control for pausing and resuming the looping video. Preserve the still reduced-motion path and keep intentional pause distinct from playback failure so pausing cannot start the 3D fallback.
- Replace the smoke test that only records requests with controlled playback and failure cases. Assert that successful desktop playback avoids the fallback and forced failure activates it. Cover the pause control, reduced motion, and a narrow touch viewport.
- Run Playwright against a production build in CI with its matching browser revision. Keep third-party calls mocked for deterministic CI. Verify mobile navigation, music, media, and the configured and unconfigured contact states on a preview. Check keyboard focus and motion on real devices before publishing.

## Order and rollback

Start with 1. Steps 2 and 3 can proceed independently once the baseline is runnable. Finish 4 with the combined release checks. Keep steps independently revertible. For a functional regression, revert its scoped change or restore a previously verified patched deployment. Keep the Mailchimp and Formspree settings separate from rollback of code.

Local verification on November 6, 2026: lint, TypeScript, and production builds passed. The configured production build passed all 30 Playwright tests. The unconfigured build passed 28 tests and skipped the two submission checks. Both mobile and reduced-motion transitions recover from a failed desktop video. Spotify artwork uses one shared thumbnail request cache and retries failed lookups.

The native booking form posts directly to Formspree before hydration. Its email fallback is kidzthesedaysofficial.ph@gmail.com. Endpoint https://formspree.io/f/xdeejrlg is configured in the ignored local environment. A single labelled live test returned HTTP 200, and Victor confirmed receipt in Gmail. A build with the real endpoint passed all three contact checks using intercepted test submissions.

Deployment remains pending. Set NEXT_PUBLIC_FORMSPREE_ID=xdeejrlg in the deployment environment and rebuild. The connected Vercel account has access to a different team, while this project belongs to victor-7-ops-projects. The deployed public site still serves the earlier version.

Outstanding evidence: hosted CI, deployment of these commits, and real-device behavior. The generated package-lock.json is 7,490 lines.
