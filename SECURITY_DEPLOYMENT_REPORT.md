# Security and deployment report

28 December 2026. Site: https://shubham-bhavar.github.io/skillme-portfolio/ (plain HTML, CSS and JavaScript on GitHub Pages; no backend, no login, no cookies).

**Verdict: ready to deploy**, once the owner approves the commit. No critical or high finding. Real Safari and real phones were not tested; see "Remaining risks".

## 1. Security findings

"Confirmed" means it was reproduced. "Theoretical" means no working attack was found.

| # | Finding | Severity | Kind | State |
| --- | --- | --- | --- | --- |
| 1 | If `script.js` failed to load, sending the contact form put the name, email and message in the page address | Medium | Confirmed | Fixed |
| 2 | The link check accepted `//other-site` as a local path. Only the site's own data and GitHub's API reach it | Low | Confirmed in the function, no way in found | Fixed |
| 3 | No Content Security Policy, so an injected script would have run | Low | Theoretical: no injection was found | Fixed |
| 4 | No spam protection for the day a Formspree ID is added | Low | Theoretical: no ID is set yet | Fixed |
| 5 | GitHub Actions were referenced by a movable version tag, in a workflow that can write to the repository | Low | Theoretical | Fixed |
| 6 | A wrong address showed GitHub's plain error page | Information | Confirmed | Fixed |
| 7 | WebKit (Safari's engine) crashed when a case study closed | High for visitors, not a security issue | Confirmed, 6 of 6 | Fixed, 0 of 12 |
| 8 | Firefox could shift the page 4px sideways with reduced motion | Low, not a security issue | Confirmed | Fixed |

**Checked and clean**

- Secrets: no hit in the files or in the 44 commits of this repository. The scanner found both planted test secrets.
- Hostile text through GitHub's API, the page address, local storage, the terminal, the role check and the contact form: nothing ran.
- No script, font or image from another company. No location or camera data in 84 images. The CV holds the public email address and no phone number.
- HTTPS: `http://` redirects, and the HSTS header is present.

## 2. Fixes

1. **Contact form** (`index.html`, `script.js`): without the script, the form now goes to the visitor's email app. Tested with the script blocked: the address stays clean, and an empty form is stopped.
2. **Link check** (`script.js`): `safeUrl()` refuses `//other-site`. 15 of 15 cases give the right answer.
3. **Content Security Policy** (`index.html`, new `tools/check-csp.mjs`): the page may load only its own files and contact only GitHub's API and Formspree. Injected code is blocked. A form pointed at another site is blocked too. The checker fails when an inline script changes without its new hash.
4. **Spam trap** (`index.html`, `script.js`): a hidden field, `_gotcha`. Formspree's documentation says it drops messages that have it filled in. Tested against a mocked Formspree, not the real service.
5. **Pinned actions** (`.github/workflows/refresh-data.yml`): `checkout` v5.1.0 and `setup-node` v5.0.0 by commit. The policy check is the last step, so data is refreshed even when it fails. The file is valid; the workflow itself has not run yet with this change.
6. **404 page** (new `404.html`, `style.css`): in the site's design, with no scripts. Tested under `/skillme-portfolio/` with a deep wrong address.
7. **WebKit crash** (`portal.js`, `style.css`): the page's scroll lock was released during the closing animation, which crashes WebKit. A bare test page crashes the same way. The lock is now a class that is removed just before the animation.
8. **Sideways shift** (`style.css`): the hero clips its overflow in every mode on wide screens.

## 3. Browser tests

Each run opens all seven case studies and tests the zoom, circle, cards, About section, form, CV download, images, console and policy violations.

| Engine | Laptop 1440 | Tablet 768 | Phone 390 | Reduced motion |
| --- | --- | --- | --- | --- |
| Firefox 162.0.1 | 30/30 | 29/29 | 29/29 | 29/29 at 1440 |
| WebKit 27.2 | 30/30 | 28/29 * | 28/29 * | 29/29 at 1440 and 390 |
| Edge 159 | 30/30 | not run | not run | not run |
| Chrome | own suites, all passed | see note | own suites, all passed | passed |
| **Safari, real iPhone or Mac** | **not tested** | **not tested** | **not tested** | **not tested** |

WebKit is the engine inside Safari, run here on Windows by Playwright. It is a good sign for Safari, not proof.

\* The one failing check is "no sideways scroll": WebKit sometimes reports a wider page while sections still wait, tilted, for their entrance. The page could not be moved sideways (0px) at either size, was exactly as wide as the screen once everything had appeared, and behaves the same without these fixes. No text is cut off.

Earlier failures in these runs that came from the tests: two in WebKit at laptop size while two browsers ran at once (30/30 alone, twice), and the About check on phones, which looked before the text had passed its trigger line.

Chrome at tablet size (820px): a case study, all images and the policy were rechecked after these fixes; the full case study suite ran at 820px before them.

**The five cinematic features under the policy:** project portal, circle, liquid About, hero zoom and flip cards work in Firefox, WebKit, Edge and Chrome with 0 policy violations.

## 4. Accessibility and speed

- axe-core: no violations on the tested case studies at 1440 (both themes) and 390 (light), or on the 404 page.
- Keyboard, focus, history and direct links: all suites passed.
- Lighthouse, phone, local server, 5 runs: performance 51, 83, 85, 74 and 83, median 83. The low runs are most likely this computer being busy; the live site should be measured after deployment. Accessibility, best practices and SEO: 100. Layout shift: 0.
- Not tested: a real screen reader.

## 5. Remaining risks

| Risk | Level | What to do |
| --- | --- | --- |
| Real Safari and phones untested | Medium | After deployment, open the site on an iPhone, then open and close a case study |
| GitHub Pages cannot set security headers, so another site could show this one in a frame | Low | Accept: there is no login or account to abuse. Only another host could fix it |
| Styles written on elements are allowed (`style-src-attr 'unsafe-inline'`), because the design uses them | Low | Accept |
| The `main` branch is not protected | Low | Optional: block force pushes in the repository settings. The daily data commit must still be able to push |
| Whether the email app opens without the script depends on the visitor's device | Low | The email address is also shown on the page |
| LinkedIn and LeetCode refuse automatic link checks | Low | Open both links by hand once |

## 6. Deployment configuration

- Host: GitHub Pages, built by GitHub from the `main` branch, root folder. No new workflow is needed.
- HTTPS is enforced. All paths are relative, except the base path in `404.html`, which must change if the repository is renamed or gets its own domain.
- `refresh-data.yml` runs daily and commits the GitHub figures.

## 7. How to deploy

GitHub has one newer automatic commit (`261e9eb`, refreshed figures). A rehearsal of the merge in a separate folder gave no conflicts in `index.html`, and the policy still matched. Never force-push.

```powershell
cd C:\Users\Admin\Desktop\skillme-portfolio
node tools/check-csp.mjs
git add 404.html case-studies.js cinema.js portal.js tools/check-csp.mjs SECURITY_DEPLOYMENT_REPORT.md
git add .github/workflows/refresh-data.yml README.md docs/AUDIT.md docs/DESIGN-SYSTEM.md heatmap.js index.html motion.js script.js style.css
git commit -m "Add case studies, large movements and security fixes"
git fetch origin
git merge origin/main
node tools/check-csp.mjs
git push origin main
```

Then wait for the Pages build and check:

1. The live page opens without console errors, and a case study opens and closes.
2. A wrong address, such as `/skillme-portfolio/test`, shows the new 404 page.
3. The CV downloads, and the contact form offers the email button.
4. Run `Refresh profile data` by hand in the Actions tab: every step should be green.

## 8. How to go back

```powershell
git log --oneline -5
git revert <the commit made above>
git push origin main
```

This restores the old site as a new commit and keeps the history and the daily figures. A full copy from before the security fixes is in `Desktop\skillme-portfolio-backup-2026-12-28`.

## 9. Files changed

| File | Security and browser fixes | Case studies and movements (same day, earlier) |
| --- | --- | --- |
| `index.html` | policy, form fallback, spam trap | yes |
| `script.js` | link check, form | yes |
| `style.css` | scroll lock, hero clip, 404 page | yes |
| `portal.js` | scroll lock | new file |
| `404.html`, `tools/check-csp.mjs`, this report | new files | |
| `.github/workflows/refresh-data.yml` | pinned actions, policy check | |
| `README.md`, `docs/AUDIT.md` | security notes | yes |
| `cinema.js`, `case-studies.js` | | new files |
| `motion.js`, `heatmap.js`, `docs/DESIGN-SYSTEM.md` | | yes |
