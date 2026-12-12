# Material You for authentik

Version **1.0.0** · [All themes](../../README.md)

A self-contained Brand theme for **authentik 2026.11.0**. Choose one stylesheet for your Brand. Each file includes light, dark and increased-contrast colors.

| Download | Applies to |
| --- | --- |
| [Complete theme](../../dist/material-you-all.css) | Authentication flows, application library, personal settings and administration |
| [Admin only](../../dist/material-you-admin.css) | Administration, including the dashboard, directory, forms, wizards and flow diagram |
| [Original preset](../../dist/material-you.css) | Authentication flows, application library and personal settings. This remains the builder default. |

[Online configurator](https://medformatik.github.io/authentik-themes/#theme=material-you) · [Offline configurator](../../dist/theme-builder.html) · [Screenshots](https://medformatik.github.io/authentik-themes/#theme=material-you&page=gallery) · [User theme research](../../docs/superpowers/specs/2026-12-12-material-you-design.md) · [Admin research](../../docs/superpowers/specs/2026-12-12-admin-design.md) · [User theme plan](../../docs/superpowers/plans/2026-12-12-material-you.md) · [Admin plan](../../docs/superpowers/plans/2026-12-12-admin.md)

![Admin directory rendered with the release frontend](screenshots/admin-users.webp)

## Install or roll back

1. Use a test domain or staging Brand first. Keep an existing administrator session open. In the [authentik Admin interface](https://docs.goauthentik.io/customize/branding/) open **System → Brands** and edit the Brand matching that domain.
2. Save an exact copy of any existing **Custom CSS**. Paste the entire contents of **one** of the stylesheets above into that field and save. Use plain CSS without HTML tags. Mixing two themes can give unpredictable results.
3. Open the domain in a separate private window. The examples use the **Stacked** flow layout. Check both modes, your longest labels, password reset, all required MFA and external providers, error handling, app launch and settings. Confirm keyboard focus and that controls remain reachable at 200% zoom. If you enable administration, also check navigation, permissions, a provider dialog and access to the Brand editor. The builder stays on your computer.
4. To roll back, restore the previous CSS or clear the field if it was empty. Save, then open a fresh session. Authentik [suppresses Brand CSS in safe mode](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/authentik/brands/utils.py#L72-L91).

No server rebuild, JavaScript injection or additional asset host is needed. The theme makes no remote requests. Authentik and any configured images or providers can still make their usual requests.

## Choose a palette

Use the [configurator](https://medformatik.github.io/authentik-themes/#theme=material-you) or open the saved [theme-builder.html](../../dist/theme-builder.html) in a modern browser. Choose Violet, Teal, Blue, Clay or enter a six-digit hex color. Under **Apply to**, select any combination of **Authentication flows**, **Apps and personal settings** and **Admin interface**. Select all three to match the complete preset. Switching between sample views only changes the preview. Preview light and dark, then **Download CSS** or **Copy CSS**. The download always includes both schemes plus increased contrast. If clipboard access is unavailable the builder selects the CSS for manual copying.

![The local theme builder with the default violet palette](screenshots/builder.png)

The starting color defaults to `#6750A4`. Google's [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) generates Tonal Spot colors for the classic Material 3 system. A seed influences many roles and can differ visibly from the resulting button color. The installed CSS follows authentik's mode. Colors are generated per Brand, with no wallpaper access or per-user color service.

* **Embed Roboto** includes a Latin variable font with its license. Other scripts fall back to local fonts. Turn it off for a smaller file or where data fonts are blocked. The fallback stack uses locally installed Roboto or the system font.
* **Tonal background** applies to flows only. It draws the curves in CSS. Turn it off to retain authentik's flow artwork and its responsive visibility rules. The builder shows a plain surface in this mode. The preview uses the authentik logo and example accounts.

## Administration

The Admin interface uses the same palette with denser type, smaller action buttons and a tonal navigation drawer. It styles the command palette, notification drawer, overview, tables, filtering, statuses, tabs, permission views, destructive confirmations, role and provider forms, wizards, flow diagrams and the code editor. Authentik owns the actual links, permissions, focus management and behavior. Some narrow records and diagrams scroll within their panel.

The login chart has a light plot area in both modes because its canvas draws fixed dark tick labels. Data series, syntax highlighting, identity images and upstream icons keep their own colors. Uncommon or enterprise-specific controls can retain parts of authentik's styling.

## Before and after

[Browse the gallery](https://medformatik.github.io/authentik-themes/#theme=material-you&page=gallery). These are Playwright captures of the released authentik frontend, with the same example identities and challenges on each side. Each pair uses the same viewport and sample time.

| View | Original | Material You |
| --- | --- | --- |
| Sign in | [Light](../../docs/stock/2026.11.0/login.webp) | [Light](screenshots/login.webp) |
| Sign in | [Mobile](../../docs/stock/2026.11.0/login-mobile.webp) | [Mobile](screenshots/login-mobile.webp) |
| Password | [Dark](../../docs/stock/2026.11.0/password-dark.webp) | [Dark](screenshots/password-dark.webp) |
| Incorrect password | [Mobile](../../docs/stock/2026.11.0/error-mobile.webp) | [Mobile](screenshots/error-mobile.webp) |
| MFA choices | [Mobile](../../docs/stock/2026.11.0/mfa.webp) | [Mobile](screenshots/mfa.webp) |
| Application library | [Desktop](../../docs/stock/2026.11.0/library.webp) | [Desktop](screenshots/library.webp) |
| Application library | [Mobile](../../docs/stock/2026.11.0/library-mobile.webp) | [Mobile](screenshots/library-mobile.webp) |
| Personal settings | [Desktop](../../docs/stock/2026.11.0/settings-dark.webp) | [Desktop](screenshots/settings-dark.webp) |
| Personal settings | [390 px](../../docs/stock/2026.11.0/settings-mobile.webp) | [390 px](screenshots/settings-mobile.webp) |
| Admin directory | [Desktop](../../docs/stock/2026.11.0/admin-users.webp) | [Desktop](screenshots/admin-users.webp) |
| Admin directory | [390 px](../../docs/stock/2026.11.0/admin-mobile.webp) | [390 px](screenshots/admin-mobile.webp) |
| Admin dashboard | [Dark](../../docs/stock/2026.11.0/admin-dashboard.webp) | [Dark](screenshots/admin-dashboard.webp) |
| New user wizard | [Dark](../../docs/stock/2026.11.0/admin-wizard.webp) | [Dark](screenshots/admin-wizard.webp) |
| Flow diagram | [Light](../../docs/stock/2026.11.0/admin-diagram.webp) | [Light](screenshots/admin-diagram.webp) |

## Support and limitations

The stylesheet targets modern browsers with container queries, `:has()`, `color-mix()` and `light-dark()`. Shared rules use a named container across authentik's shadow roots. Some styles depend on internal PatternFly classes, stage names and parts. Recheck each release before upgrading. Other versions, custom stages, right-to-left layouts and arbitrary Brand overrides have no compatibility guarantee.

Browser-owned passkey prompts, embedded third-party challenges, email messages and server-only fallback pages are outside the theme. Testing covered selected workflows. Real MFA devices, CAPTCHA, mail delivery, live external providers, policy execution, all permission combinations and formal accessibility conformance remain unverified.

On the 2026.11.0 library view toggle, pressing Enter in local Chromium produced two clicks and left the view unchanged in both the original and themed screens. Use Space or a pointer to switch views. See the [upstream key handler](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/web/src/user/LibraryPage/ak-library-impl.ts#L337-L353). This stylesheet leaves the handler intact.

## Local verification

The macOS build used Node 24.22.2 and Playwright 1.65.2. All three stylesheets and the builder matched byte for byte across repeat builds. The following checks used the pinned frontend with synthetic data or ran offline.

| Check | Result |
| --- | --- |
| Generator | 11 passed, including eight seeds across both modes and contrast levels |
| Offline builder | Passed invalid input, light and dark previews, clipboard fallback, all four font and background combinations, all seven valid interface combinations, rejection of an empty selection and safe mode isolation |
| Chromium | 20 themed flow and user scenarios, seven stock comparisons, admin isolation with the original preset and 11 themed admin scenarios passed |
| Firefox and WebKit | Each passed the 11 admin scenarios |

The regressions include the text position inside selected and unselected navigation pills, QR bounds with a long issuer and email, first-time MFA choices without icons, list rows with reduced motion and a mobile consent confirmation that was opened and cancelled. The admin checks include menu expansion, keyboard focus, a destructive confirmation that was cancelled, notifications, command search, paging and filtering roles, editing a Brand, permissions, the event log, a user wizard, OAuth2 forms down to 360 px, the dashboard and diagram controls. Increased-contrast checks measure the rendered text, link and icon colors against selected user rows, wizard choices and flow nodes.

### Disposable server

A separate smoke test used the official 2026.11.0 arm64 image (manifest `sha256:97777917c6bbce8a012d40d09f821ff8b02085ac917852cfc8d6633b9795ce76`) on 127.0.0.1 with a temporary PostgreSQL 18 database. We used one authentik process group at a time, with a 0.7 CPU and 850 MiB limit on each container and 0.3 CPU and 240 MiB on the database. No Docker socket or existing database was mounted. The worker initialized the database and was stopped before the server ran.

The Brand API stored the combined CSS with the final newline trimmed. Chromium completed a real sign-in, opened and cancelled a user deletion, opened OAuth2 provider configuration and user permissions, rendered the default authentication diagram, reopened the Brand CSS editor and loaded the user interface without a page exception. This check preceded the final search field, pagination and increased-contrast refinements. Those changes were tested in the release frontend harness. The temporary server, database, test credentials, networks and server image were removed. No production instance or hosted CI was used.

## Rebuild and verify

Use Node.js 22 or newer and npm in the project root. Opening the prebuilt HTML or using the prebuilt CSS requires neither.

```sh
npm ci --ignore-scripts --no-audit --no-fund --maxsockets=1
npm run build
npm test
```

Generate a custom file without changing the defaults. Pass any nonempty comma-separated subset of `flow,user,admin`. The default is `flow,user`. Omit `--system-font` to embed Roboto and `--keep-background` to include the tonal artwork.

```sh
npm run build -- --theme material-you --interfaces flow,user,admin --seed '#006a60' --out dist/custom.css --system-font --keep-background
```

The browser checks require Playwright's matching Chromium headless shell. If absent, install it once with `npx playwright-core install chromium --only-shell`. Run the following to check generated files, run color and generator checks, test the offline builder and compare themed and original screens sequentially.

```sh
GOMAXPROCS=1 UV_THREADPOOL_SIZE=1 nice -n 19 npm run verify
```

On first use [the harness](../../tests/assets.mjs) fetches only the pinned public web layer of `ghcr.io/goauthentik/server:2026.11.0` (about 45 MB). It checks SHA-256 before extraction with `tar` and caches it in `.cache/`. Each browser runs one page at a time with intercepted API calls and local assets. No containers, test account or listening server are required.

* Run a subset with `npm run test:browser -- login password library settings`. Use `npm run test:admin` for all administration checks or `npm run test:admin -- users permissions narrow diagram` for a subset. Prefix with `ENGINE=firefox` or `ENGINE=webkit` if those Playwright engines are installed. Those engines check behavior and layout without comparing pixels.
* The Chromium flow and user reference images were captured on macOS. A pixel counts as changed if any RGB channel differs by more than 22. More than 1% changed pixels fails the comparison. Look in `.cache/` for the failing image and inspect any font or OS differences.
* To deliberately replace baselines after reviewing a change, run `npm run test:browser -- --update` and, for an upstream update, `npm run test:browser -- --stock --update`. Admin checks use behavior, geometry and computed styles because live timestamps and canvas charts vary. Use `npm run test:admin -- --update` and `npm run test:admin -- --stock --update` to refresh the admin reference PNGs. To refresh the separate gallery, follow the [capture instructions](../../CONTRIBUTING.md#refresh-the-preview-and-gallery). Inspect the resulting diff. The web layer digest, asset version, fixture markup and selectors must be reviewed together.

## Licensing

The original theme and builder code use the [MIT license](../../LICENSE).

The offline tool contains bundled [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) under Apache 2.0. The optional [Roboto variable font](https://fontsource.org/fonts/roboto) is distributed under the SIL Open Font License 1.1. Open **Install → Licenses** in the configurator for all notices. The CSS includes the font notice when the font is embedded. Screenshots show the authentik interface and its original branding. The release frontend itself stays in the test cache.
