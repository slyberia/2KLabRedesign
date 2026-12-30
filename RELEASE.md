# Release and handoff checklist

## Local review

From the repository root, with Node 22.x:

```bash
npm ci
npm --prefix web ci
npm --prefix web run typecheck
npm --prefix web test
npm --prefix web run build
npm --prefix web exec -- playwright install chromium
npm --prefix web run test:e2e
npm audit
npm --prefix web audit
```

For a local browser preview: `npm --prefix web run preview`. The dev/preview bridge uses an isolated folder and temporary session key, not a cloud data store. Do not enter real personal information; demo sign-in is name-only, not authentication suitable for a real user account.

## Required owner approval before hosting

- Select or authorize the Vercel project and a dedicated **private** Blob test store. Do not reuse production data for integration tests.
- Provide `SESSION_SECRET` (random, 32+ characters) and the authorized `BLOB_READ_WRITE_TOKEN` using Vercel's environment configuration; never commit them.
- Confirm rate limiting (particularly sign-in, community publishing and ratings) and moderation for user-submitted names/builds. Name-only demo identities can be impersonated; keep the demo clearly labeled and consider restricting access until safeguards are approved.
- Approve preview deployment only; do not promote to production or connect a domain without further approval.

## Preview verification

1. Build from the release branch using the repository's root and existing `vercel.json`. Confirm all eight clean routes and legacy redirects.
2. Run the real Blob suite against the **dedicated test store**. It creates uniquely prefixed objects and removes them afterward. Verify missing files, read-after-write, stale ETag rejection and concurrent first creation/updates.
3. Use disposable demo names A and B. Confirm save/reload, shared-device sign-out, community publish/rate/remove permissions and private storage. Never test with personal data.
4. Check HTTPS cookies (Secure, HttpOnly, SameSite=Lax), response CSP, noindex and no-store API headers; verify a mismatched Origin is refused.
5. Run the physical controller checklist below. Browser synthetic inputs are not hardware evidence.
6. Verify actual rendered layout, keyboard navigation and touch controls on desktop and mobile, with the developer console open for script and CSP errors.
7. Record the deployment URL, commit, tests passed/failed/skipped and any rollback target. Obtain owner approval before merging or making production changes.

## Physical controller checklist

Use the actual preview website on a desktop browser with a USB or Bluetooth standard-mapped controller. For each hardware/browser combination, record the operating system, browser, controller and connection type.

- Connect, enable live input and press a button. Confirm device name and standard mapping.
- Test both sticks, trigger presses, directional buttons and neutral return; compare raw and simulated layers.
- Record, replay and seek an attempt. Check visible input traces and feedback against the selected lesson.
- Toggle each simulation independently; turning simulation off must restore raw response.
- Disconnect and reconnect, change device, blur the page and return. Input must remain paused or reset rather than showing stale live input.
- Try pointer practice when no controller is connected. On a touch device, verify controls remain reachable.

A passing result confirms browser compatibility only, not in-game move execution or console latency.
