# Liquid Glass for authentik

**1.0.0 · authentik 2026.11.0** · [Design research](../../docs/liquid-glass.md) · [Collection](../../README.md)

An independent CSS interpretation of Apple's [Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/) design for the web. It uses the local system font, soft reflections on navigation and task sheets, and opaque fields and tables. Desktop layouts keep compact controls and a sidebar. Narrow screens get larger actions, grouped lists and a reflowing settings menu. Your Brand, authentication methods and account actions stay in place.

![Light sign-in with Tide wallpaper](screenshots/login.webp)

## Install or roll back

Choose **one** preset. Each follows authentik’s light or dark appearance. Open the file on GitHub and use **Copy raw file**.

| Preset | Includes |
| --- | --- |
| [Complete](../../dist/liquid-glass-all.css) | Sign-in, flows, app library, personal settings and administration |
| [User-facing](../../dist/liquid-glass.css) | Sign-in, flows, app library and personal settings |
| [Admin only](../../dist/liquid-glass-admin.css) | Administration |

1. Keep an existing administrator session open. In [System → Brands](https://docs.goauthentik.io/customize/branding/), edit the Brand for your test domain. Save the original **Custom CSS** somewhere safe.
2. Replace the field with the contents of one CSS file and save. No script, external font, custom template or separate web server is required.
3. In a separate private window, check the domain, logo, languages, password recovery, MFA and alternative providers. Verify the app library, settings and admin screens that you enabled. Try a narrow window, keyboard navigation and both appearances.
4. To roll back, restore your original CSS or clear the field and save. Recheck each selected interface after upgrading authentik. Avoid stacking full themes.

## Customize online or offline

Open the [shared configurator](https://medformatik.github.io/authentik-themes/#theme=liquid-glass) and select **Offline** to save a standalone copy. Alternatively, on GitHub open [liquid-glass-builder.html](../../dist/liquid-glass-builder.html), choose **Download raw file** and open the saved HTML in a browser. The preview uses example content and the generated stylesheet. It accepts no credentials. It stays local and works offline.

![Liquid Glass configurator](screenshots/builder.png)

- **Apply to** starts with flows and personal pages enabled. Select any nonempty combination. A flow embedded inside administration or personal settings belongs to the enclosing interface.
- **Accent color** accepts a six-digit hex value or a color swatch. Link and action colors adjust separately for legibility. Error, warning and success roles keep their own colors.
- **Glass tint** adjusts the surface from a bounded translucent material to solid at 100%. The default is 25%. The weakest setting still uses an 80% fill to keep the foreground readable over arbitrary artwork.
- **Tide wallpaper** embeds the original day and night artwork in the flow CSS. Switch it off to retain the Brand’s existing flow background. The sample then shows a plain canvas.
- **Light** and **Dark** change the preview only. Use **Copy CSS** or **Download CSS** to export. The file contains both appearances. A manual selection appears if the browser blocks clipboard access.

## Before and after

These are captures of the pinned authentik frontend with synthetic accounts and applications. Use the [comparison gallery](https://medformatik.github.io/authentik-themes/#theme=liquid-glass&page=gallery) online or in the standalone file to switch themes without losing your current screen.

| Screen | Original | Liquid Glass |
| --- | --- | --- |
| Sign in | [Light](../../docs/stock/2026.11.0/login.webp) | [Light](screenshots/login.webp) |
| Sign in | [Mobile](../../docs/stock/2026.11.0/login-mobile.webp) | [Mobile](screenshots/login-mobile.webp) |
| Password | [Dark](../../docs/stock/2026.11.0/password-dark.webp) | [Dark](screenshots/password-dark.webp) |
| Incorrect password | [Mobile](../../docs/stock/2026.11.0/error-mobile.webp) | [Mobile](screenshots/error-mobile.webp) |
| MFA choices | [Mobile](../../docs/stock/2026.11.0/mfa.webp) | [Mobile](screenshots/mfa.webp) |
| Applications | [Desktop](../../docs/stock/2026.11.0/library.webp) | [Desktop](screenshots/library.webp) |
| Applications | [Mobile](../../docs/stock/2026.11.0/library-mobile.webp) | [Mobile](screenshots/library-mobile.webp) |
| Settings | [Desktop](../../docs/stock/2026.11.0/settings-dark.webp) | [Desktop](screenshots/settings-dark.webp) |
| Settings | [390 px](../../docs/stock/2026.11.0/settings-mobile.webp) | [390 px](screenshots/settings-mobile.webp) |
| Directory | [Desktop](../../docs/stock/2026.11.0/admin-users.webp) | [Desktop](screenshots/admin-users.webp) |
| Directory | [390 px](../../docs/stock/2026.11.0/admin-mobile.webp) | [390 px](screenshots/admin-mobile.webp) |
| Overview | [Dark](../../docs/stock/2026.11.0/admin-dashboard.webp) | [Dark](screenshots/admin-dashboard.webp) |
| New user wizard | [Dark](../../docs/stock/2026.11.0/admin-wizard.webp) | [Dark](screenshots/admin-wizard.webp) |
| Flow diagram | [Light](../../docs/stock/2026.11.0/admin-diagram.webp) | [Light](screenshots/admin-diagram.webp) |

![Admin directory and user actions](screenshots/admin-users.webp)

## Support and limitations

- The theme uses authentik's Brand CSS, custom properties, shadow-root styles and parts. It requires modern selectors and named CSS containers. Safe mode and unselected interfaces retain authentik styling. Custom templates, plug-ins and changes to authentik’s internal markup can affect coverage.
- The [Apple design research](../../docs/liquid-glass.md) explains the visual choices. The web material approximates depth with diffusion, contrast and highlights. Native optical refraction, motion based on device sensors and system tint settings are outside Brand CSS.
- Increased contrast, reduced transparency and browsers without backdrop filtering get solid surfaces. Reduced motion removes theme transitions and press scaling. Browser support for reduced transparency varies. Choose 100% tint for consistently solid output. Forced colors use the browser palette.
- Wider data tables retain local scrolling so actions and headings stay reachable. Charts drawn on canvas keep authentik's data colors. The theme cannot change provider pages, email, embedded third-party widgets, password managers, native passkey sheets or browser prompts.
- Browser tests replay the actual release frontend locally with synthetic API responses. They do not authenticate against a running server or certify every deployment, extension, physical device or browser version.

## Rebuild and verify

Use Node.js 22+ and npm in the repository root. The optional CLI tint is an integer from 0 to 100. Use `--keep-background` to omit the artwork.

```sh
npm ci --ignore-scripts --no-audit --no-fund --maxsockets=1
npm run build -- --theme liquid-glass
npm run build -- --theme liquid-glass --seed '#5856d6' --tint 50 --interfaces flow,user,admin --out dist/custom.css
npm run check
```

For browser verification, install the matching Playwright engines if needed. The [fixture](../../tests/assets.mjs) downloads the pinned frontend layer once, verifies its digest and reuses the local cache. Tests open one page at a time.

```sh
npx playwright-core install chromium --only-shell
npm run test:builder
npm run test:glass
# Optional cross-engine interaction and layout checks
npx playwright-core install webkit firefox
ENGINE=webkit npm run test:glass:browser
ENGINE=webkit npm run test:glass:admin
ENGINE=firefox npm run test:glass:browser
ENGINE=firefox npm run test:glass:admin
```

Chromium compares the flow and personal screenshots against macOS references. Differences above 22 in any RGB channel count as changed pixels. More than 1% changed pixels fails the comparison. Review failures in `.cache/` before regenerating with `npm run test:glass:browser -- --update`. The admin cases assert interaction, layout and contrast because times and canvas charts vary. Refresh the admin gallery with `npm run test:glass:admin -- --update`. The builder test checks offline operation, all interface combinations, copy fallback, safe mode and solid materials.

## License

The original theme, artwork and builder use the [MIT license](../../LICENSE). This independent community theme has no affiliation with Apple or authentik. The shared configurator includes the [Material You dependencies and notices](../material-you/README.md#licensing). The Liquid Glass CSS redistributes no Apple fonts, symbols, branding or wallpapers. Screenshots include authentik's own interface and branding.
