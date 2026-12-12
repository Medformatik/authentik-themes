# Material You for authentik

A self-contained Brand stylesheet for **authentik 2026.11.0**. It styles login and verification flows, the application library and personal settings. Authentik keeps control of authentication, routing, content, logos and locale. Admin and safe mode keep their original appearance.

[Ready-to-paste CSS](dist/material-you.css) · [Offline theme builder](dist/theme-builder.html) · [Design research](docs/superpowers/specs/2026-12-12-material-you-design.md) · [Implementation plan](docs/superpowers/plans/2026-12-12-material-you.md)

![Light sign-in rendered with the release frontend](docs/screens/login.png)

## Install or roll back

1. Use a test domain or staging Brand first. Keep an existing administrator session open. In the [authentik Admin interface](https://docs.goauthentik.io/customize/branding/) open **System → Brands** and edit the Brand matching that domain.
2. Save an exact copy of any existing **Custom CSS**. Paste the entire contents of [material-you.css](dist/material-you.css) into that field and save. Use plain CSS without HTML tags. Mixing two themes can give unpredictable results.
3. Open the domain in a separate private window. The examples use the **Stacked** flow layout. Check both modes, your longest labels, password reset, all required MFA and external providers, error handling, app launch and settings. Confirm keyboard focus and that controls remain reachable at 200% zoom. The builder is only for generating CSS and stays on your computer.
4. To roll back, restore the previous CSS or clear the field if it was empty. Save, then open a fresh session. Authentik [suppresses Brand CSS in safe mode](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/authentik/brands/utils.py#L72-L91).

No server rebuild, JavaScript injection or additional asset host is needed. The theme makes no remote requests. Authentik and any configured images or providers can still make their usual requests.

## Choose a palette

Open [theme-builder.html](dist/theme-builder.html) locally in a modern browser. Choose Violet, Teal, Blue, Clay or enter a six-digit hex color. Preview light and dark, then **Download CSS** or **Copy CSS**. The download always includes both schemes plus increased contrast. If clipboard access is unavailable the builder selects the CSS for manual copying.

![The local theme builder with the default violet palette](docs/screens/builder.png)

The starting color defaults to `#6750A4`. Google's [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) generates Tonal Spot colors for the classic Material 3 system. A seed influences many roles and can differ visibly from the resulting button color. The installed CSS follows authentik's mode. Colors are generated per Brand, with no wallpaper access or per-user color service.

* **Embed Roboto** includes a Latin variable font with its license. Other scripts fall back to local fonts. Turn it off for a smaller file or where data fonts are blocked. The fallback stack uses locally installed Roboto or the system font.
* **Use tonal background** draws the curves in CSS. Turn it off to retain authentik's flow artwork and its responsive visibility rules. The builder shows a plain surface in this mode. Its sample icon and text are illustrative.

## Before and after

[Browse the gallery](docs/gallery.html). These are Playwright captures of the released authentik frontend, with the same example identities and challenges on each side.

| View | Original | Material You |
| --- | --- | --- |
| Sign in | [Light](docs/screens/stock-login.png) | [Light](docs/screens/login.png) |
| Password | [Dark](docs/screens/stock-password-dark.png) | [Dark](docs/screens/password-dark.png) |
| Incorrect password | [Mobile](docs/screens/stock-error-mobile.png) | [Mobile](docs/screens/error-mobile.png) |
| MFA choices | [Mobile](docs/screens/stock-mfa.png) | [Mobile](docs/screens/mfa.png) |
| Application library | [Desktop](docs/screens/stock-library.png) | [Desktop](docs/screens/library.png) |
| Personal settings | [Desktop](docs/screens/stock-settings-dark.png) | [Desktop](docs/screens/settings-dark.png) |
| Personal settings | [320 px](docs/screens/stock-settings-mobile.png) | [320 px](docs/screens/settings-mobile.png) |

## Support and limitations

The stylesheet targets modern browsers with container queries, `:has()`, `color-mix()` and `light-dark()`. Shared rules use a named container across authentik's shadow roots. Some styles depend on internal PatternFly classes, stage names and parts. Recheck each release before upgrading. Other versions, custom stages, right-to-left layouts and arbitrary Brand overrides have no compatibility guarantee.

Browser-owned passkey prompts, embedded third-party challenges, email messages, server-only fallback pages and the Admin interface are outside the theme. The test harness uses the compiled frontend with local HTTP responses. It exercises presentation and selected interactions. It cannot certify a server login, a real MFA device, CAPTCHA, mail delivery, live policy execution, every account dialog or accessibility conformance.

On the 2026.11.0 library view toggle, pressing Enter in local Chromium produced two clicks and left the view unchanged in both the original and themed screens. Use Space or a pointer to switch views. See the [upstream key handler](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/web/src/user/LibraryPage/ak-library-impl.ts#L337-L353). This stylesheet leaves the handler intact.

## Local verification

The macOS build used Node 24.22.2 and Playwright 1.65.2. The two generated files matched byte for byte across repeat builds. The results below come from the pinned frontend running against synthetic data.

| Check | Result |
| --- | --- |
| Generator | 10 passed, including eight seeds across both modes and contrast levels |
| Offline builder | Passed invalid input, light and dark previews, clipboard fallback and all four font and background combinations |
| Chromium | 20 themed scenarios, seven stock comparisons and one isolated admin fixture passed |
| Firefox and WebKit | Each passed 11 themed scenarios and one isolated admin fixture |

The regressions include the text position inside selected and unselected navigation pills, QR bounds with a long issuer and email, first-time MFA choices without icons, list rows with reduced motion and a mobile consent confirmation that was opened and cancelled. A full Admin session, external identity providers, actual devices, a running authentik backend and hosted CI were outside this run.

## Rebuild and verify

Use Node.js 22 or newer and npm in the project root. Opening the prebuilt HTML or using the prebuilt CSS requires neither.

```sh
npm ci --ignore-scripts --no-audit --no-fund --maxsockets=1
npm run build
npm test
```

Generate a custom file without changing the defaults. Omit either flag to keep that feature enabled.

```sh
npm run build -- --seed '#006a60' --out dist/custom.css --system-font --keep-background
```

The browser checks require Playwright's matching Chromium headless shell. If absent, install it once with `npx playwright-core install chromium --only-shell`. Run the following to rebuild, run color and generator checks, test the offline builder and compare themed and original screens sequentially.

```sh
GOMAXPROCS=1 UV_THREADPOOL_SIZE=1 nice -n 19 npm run verify
```

On first use [the harness](tests/assets.mjs) fetches only the pinned public web layer of `ghcr.io/goauthentik/server:2026.11.0` (about 45 MB). It checks SHA-256 before extraction with `tar` and caches it in `.cache/`. Each browser runs one page at a time with intercepted API calls and local assets. No containers, test account or listening server are required.

* Run a subset with `npm run test:browser -- login password library settings`. Prefix with `ENGINE=firefox` or `ENGINE=webkit` if those Playwright engines are installed. Those engines check behavior and layout without comparing pixels.
* The Chromium reference images were captured on macOS. A pixel counts as changed if any RGB channel differs by more than 22. More than 1% changed pixels fails the comparison. Look in `.cache/` for the failing image and inspect any font or OS differences.
* To deliberately replace baselines after reviewing a change, run `npm run test:browser -- --update` and, for an upstream update, `npm run test:browser -- --stock --update`. Inspect the resulting diff. The web layer digest, asset version, fixture markup and selectors must be reviewed together.

## Third-party materials

The offline tool contains bundled [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) under Apache 2.0. The optional [Roboto variable font](https://fontsource.org/fonts/roboto) is distributed under the SIL Open Font License 1.1. Open **Licenses** in the builder for both notices. The CSS includes the font notice when the font is embedded. Screenshots show the authentik interface and its original branding. The release frontend itself stays in the test cache.
