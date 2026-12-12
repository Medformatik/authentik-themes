# authentik themes

Self-contained CSS themes for [authentik](https://goauthentik.io/). Paste one stylesheet into a Brand to change how people sign in, launch apps or manage authentik. The installed theme needs no extra server, scripts or external fonts.

## [Open the configurator](https://medformatik.github.io/authentik-themes/)

[![The configurator showing a Liquid Glass sign-in preview and CSS controls](themes/liquid-glass/screenshots/builder.png)](https://medformatik.github.io/authentik-themes/)

Switch between [Liquid Glass](https://medformatik.github.io/authentik-themes/#theme=liquid-glass) and [Material You](https://medformatik.github.io/authentik-themes/#theme=material-you), pick an accent and choose where the CSS applies. **Copy CSS** and **Download CSS** include light, dark and increased contrast. Administration is opt-in. Changing the preview screen, device or appearance leaves the export unchanged.

The preview applies your CSS to layouts captured from authentik 2026.11.0. Try the identifier, password and MFA steps, then switch to Apps, Settings or Admin. Each has a desktop and a phone layout. The sample accounts are fictional and the preview cannot accept credentials. Your Brand, flow stages and app list can look different.

In the [gallery](https://medformatik.github.io/authentik-themes/#page=gallery), choose **Compare with original** and drag the divider or use the arrow keys. The gallery shows the default presets on 14 screens captured at double resolution. Open a screenshot and choose **Actual pixels** for a closer look.

[![Application library with stock authentik on the left and Liquid Glass on the right](docs/comparison.png)](https://medformatik.github.io/authentik-themes/#page=gallery&screen=apps)

**Share link** stores the settings in a URL fragment. Anyone with the link can see those settings. Configuration and CSS generation run in your browser without connecting to an authentik instance.

**Work offline.** Select **Offline** in the [configurator](https://medformatik.github.io/authentik-themes/), or use **Download raw file** on [the bundled HTML](dist/liquid-glass-builder.html). Open the saved file in a browser. It includes the gallery, guide, generators and presets. Both original download filenames open the same configurator with the corresponding theme selected.

## Liquid Glass

[**Liquid Glass 1.0.0**](themes/liquid-glass/README.md) applies Apple's current design language to authentik **2026.11.0**. Customize the accent, glass tint and original day and night wallpaper. The system font, grouped lists and compact desktop workspace adapt to the device.

| Sign in | Administration |
| --- | --- |
| [![Liquid Glass sign-in](themes/liquid-glass/screenshots/login.webp)](themes/liquid-glass/screenshots/login.webp) | [![Liquid Glass admin directory](themes/liquid-glass/screenshots/admin-users.webp)](themes/liquid-glass/screenshots/admin-users.webp) |

[Before and after](themes/liquid-glass/README.md#before-and-after) · [Compatibility and limitations](themes/liquid-glass/README.md#support-and-limitations) · [Design research](docs/liquid-glass.md)

## Material You

[**Material You 1.0.0**](themes/material-you/README.md) brings Material 3 color, typography and shape to authentik **2026.11.0**. Start with the violet preset or generate a palette from your own brand color. Every download includes light, dark and increased-contrast colors.

| Sign in | Administration |
| --- | --- |
| [![Material You sign-in](themes/material-you/screenshots/login.webp)](themes/material-you/screenshots/login.webp) | [![Material You admin dashboard](themes/material-you/screenshots/admin-dashboard.webp)](themes/material-you/screenshots/admin-dashboard.webp) |

[See all before and after screenshots](themes/material-you/README.md#before-and-after) · [Compatibility and limitations](themes/material-you/README.md#support-and-limitations)

## Pick one stylesheet

Both designs cover authentik 2026.11.0 in light, dark and increased contrast. See the [installation guide](https://medformatik.github.io/authentik-themes/#page=install) for the Brand settings and rollback steps.

| Where to apply it | Liquid Glass | Material You |
| --- | --- | --- |
| Flows, app library, personal settings and administration | [Complete](dist/liquid-glass-all.css) | [Complete](dist/material-you-all.css) |
| Flows, app library and personal settings | [User-facing](dist/liquid-glass.css) | [User-facing](dist/material-you.css) |
| Administration only | [Admin](dist/liquid-glass-admin.css) | [Admin](dist/material-you-admin.css) |
| Offline configurator | [Start with Liquid Glass](dist/liquid-glass-builder.html) | [Start with Material You](dist/theme-builder.html) |

## Install

1. Open **System → Brands** in authentik and edit the Brand for your test domain. Save a copy of the current **Custom CSS**.
2. Open one CSS file above and copy its raw contents, or use **Copy CSS** in the builder. Paste the CSS into the Brand and save.
3. Keep your admin session open while you check sign-in and the selected interfaces in a separate private window. To roll back, restore the previous CSS or clear the field.

Recheck the theme when upgrading authentik. The [Liquid Glass](themes/liquid-glass/README.md#install-or-roll-back) and [Material You](themes/material-you/README.md#install-or-roll-back) installation guides explain what to test. Authentik controls authentication, permissions, routing and the content of each page.

## Build and contribute

The prebuilt files work without Node.js. For development, use Node.js 22 or newer and npm.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run themes
npm run check
```

- `npm run build` rebuilds every theme. Use `npm run build -- --theme material-you` to rebuild its presets and refresh the shared offline downloads.
- `npm run check` runs the unit tests and checks the committed downloads against a fresh build without rewriting them.
- `npm run site` packages the static site in `.cache/pages/`. Open the generated `index.html` directly. `npm run test:builder` builds and checks the site and both offline entry points in Chromium.
- `npm run test:preview` compares the live preview with fresh Chromium renders of the pinned release. See [how to refresh the layouts and gallery](CONTRIBUTING.md#refresh-the-preview-and-gallery).
- `npm run verify` includes the preview comparison and the [Liquid Glass](themes/liquid-glass/README.md#rebuild-and-verify) and [Material You](themes/material-you/README.md#rebuild-and-verify) browser checks. They replay the pinned authentik frontend with synthetic data, one page at a time.

[Adding another theme](CONTRIBUTING.md) covers the folder structure, interface isolation, test fixtures and downloadable presets. Designs own their visual rules. They share the authentik integration, build tools and test infrastructure.

## License

The original designs and code use the [MIT license](LICENSE). See [third-party notices](themes/material-you/README.md#licensing) for the font and color library. The [preview notices](builder/captures/) cover the captured authentik interface and branding, PatternFly, PatternFly Elements and Font Awesome. The configurator includes those notices in the Install tab. This is an independent community project.
