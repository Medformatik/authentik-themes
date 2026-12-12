# authentik themes

Self-contained CSS themes for [authentik](https://goauthentik.io/). Paste one stylesheet into a Brand to change how people sign in, launch apps or manage authentik. The installed theme needs no extra server, scripts or external fonts.

## Material You

[**Material You 1.0.0**](themes/material-you/README.md) brings Material 3 color, typography and shape to authentik **2026.11.0**. Start with the violet preset or generate a palette from your own brand color. Every download includes light, dark and increased-contrast colors.

| Sign in | Administration |
| --- | --- |
| [![Material You sign-in](themes/material-you/screenshots/login.png)](themes/material-you/screenshots/login.png) | [![Material You admin dashboard](themes/material-you/screenshots/admin-dashboard.png)](themes/material-you/screenshots/admin-dashboard.png) |

[See all before and after screenshots](themes/material-you/README.md#before-and-after) · [Compatibility and limitations](themes/material-you/README.md#support-and-limitations)

### Pick one stylesheet

| Where to apply it | CSS |
| --- | --- |
| Flows, app library, personal settings and administration | [Complete theme](dist/material-you-all.css) |
| Flows, app library and personal settings | [User-facing theme](dist/material-you.css) |
| Administration only | [Admin theme](dist/material-you-admin.css) |

**Customize it offline.** Open [theme-builder.html](dist/theme-builder.html) on GitHub, choose **Download raw file** and open the saved file in your browser. Pick a color, select the interfaces to style and download your CSS. The builder starts with flows and personal pages selected. Check **Admin interface** to include administration.

### Install

1. Open **System → Brands** in authentik and edit the Brand for your test domain. Save a copy of the current **Custom CSS**.
2. Open one CSS file above and copy its raw contents, or use **Copy CSS** in the builder. Paste the CSS into the Brand and save.
3. Keep your admin session open while you check sign-in and the selected interfaces in a separate private window. To roll back, restore the previous CSS or clear the field.

Recheck the theme when upgrading authentik. The [installation guide](themes/material-you/README.md#install-or-roll-back) explains what to test. Authentik controls authentication, permissions, routing and the content of each page.

## Build and contribute

The prebuilt files work without Node.js. For development, use Node.js 22 or newer and npm.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run themes
npm run check
```

- `npm run build` rebuilds every theme. Use `npm run build -- --theme material-you` to rebuild one.
- `npm run check` runs the unit tests and checks the committed downloads against a fresh build without rewriting them.
- `npm run verify` adds the [browser checks](themes/material-you/README.md#rebuild-and-verify). They replay the pinned authentik frontend with synthetic data, one page at a time.

[Adding another theme](CONTRIBUTING.md) covers the folder structure, interface isolation, test fixtures and downloadable presets. Designs own their visual rules. They share the authentik integration, build tools and test infrastructure.

## License

The original designs and code use the [MIT license](LICENSE). See [third-party notices](themes/material-you/README.md#licensing) for the font and color library. The screenshots show authentik and its original branding. This is an independent community project.
