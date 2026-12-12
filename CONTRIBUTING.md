# Adding a theme

A theme lives under `themes/<id>/`. The build discovers each folder from its `theme.json`. Use a short lowercase ID with optional hyphens. See [Liquid Glass](themes/liquid-glass/) for a system-font design with embedded artwork and [Material You](themes/material-you/) for a bundled font and generated palette.

## What belongs where

| Location | Responsibility |
| --- | --- |
| `themes/<id>/` | Theme metadata, generator, assets, design tokens, CSS, screenshots, documentation and visual assertions |
| [shared/authentik.js](shared/authentik.js) | Interface selection, safe mode and CSS containers across shadow roots |
| [shared/contrast.js](shared/contrast.js) | Contrast ratios for opaque hex and computed RGB colors |
| [builder/](builder/) | Offline packaging, downloads and clipboard fallback |
| [scripts/](scripts/) | Discovery, command-line options, preset ownership and output checks |
| [tests/](tests/) | Release assets, example API responses, shared browser and screenshot helpers |
| [docs/stock/](docs/stock/) | Original screenshots by authentik release |
| [dist/](dist/) | Generated files ready for users |

Keep layout, colors, typography, interaction styling, assets and theme-specific preview controls together in the design folder. Move behavior into shared code when another design has a concrete use for it.

## 1. Describe the design

The example below illustrates a future design called `example`. Each preset maps one output file to the interfaces it covers. The builder is optional. Omit the `builder` key if you only ship CSS.

```json
{
  "id": "example",
  "name": "Example",
  "version": "0.1.0",
  "authentik": "2026.11.0",
  "presets": {
    "example.css": ["flow", "user"],
    "example-all.css": ["flow", "user", "admin"],
    "example-admin.css": ["admin"]
  },
  "builder": "example-builder.html"
}
```

Use a default preset named `<id>.css`. Output filenames are unique across the collection. `custom.css` is reserved for local exports. Version the design independently and record the authentik version you verified. The current [release fixture](tests/release.mjs) targets one version across the collection.

## 2. Supply assets and generate CSS

Export `readAssets()` from `assets.mjs`. Return `{ assets, notices }` with serializable CSS strings, embedded assets and an array of third-party notice strings. Resolve files relative to the module with `new URL('./styles/flow.css', import.meta.url)`. The loader adds `projectLicense` and `authentik` to the assets. The loader runs in Node, while the generator also needs to run in a browser if the theme has an offline builder.

Export `createTheme(options, assets)` from `theme.js`. Set sensible defaults for all interfaces. The CLI passes `flow`, `user` and `admin` as booleans. Custom builds can also pass `seed`, `font` and `backdrop`. A design that supports the optional integer `--tint` argument exports `defaultTint` and validates the range in its own generator. Keep design-specific color algorithms and defaults local.

```js
import { interfaceScopes, scopedRules, stylesheet } from '../../shared/authentik.js'

export function createTheme({ flow = true, user = true, admin = false }, assets) {
  const roots = interfaceScopes({ flow, user, admin })
  return stylesheet(assets.projectLicense, [
    scopedRules(roots.endUser, 'example-user', assets.base, [
      flow && assets.flow,
      user && assets.user,
    ]),
    scopedRules(roots.admin, 'example-admin', assets.base, [assets.admin]),
  ])
}
```

Here `base` contains CSS declarations for the matching document root. Each other string contains rules for one interface. The root selector excludes safe mode. A flow embedded inside administration or personal settings belongs to the outer interface. Named containers let the same rules reach authentik components that use shadow roots.

Use [Brand CSS](https://docs.goauthentik.io/customize/branding/) without imports or remote resources. Avoid literal `<`, `>` and `&` in rules because the Brand template escapes them. Preserve authentik's labels, validation messages, focus order, confirmation steps and disabled states.

## 3. Add a builder if useful

Use the [Material You builder](themes/material-you/builder/) as an example. The packager reads `builder/builder.html`, `builder/builder.css` and `builder/builder.js` inside the theme. It fills the CSS, license and script placeholders and replaces `{{authentik}}` with the declared version. JavaScript receives `__ASSETS__` and imports the same generator as the CLI. Use [bindExport](builder/export.js) to disable exports on invalid input and handle clipboard denial. Include required third-party notices and verify downloads offline.

## 4. Check the result

```sh
npm run themes
npm run build -- --theme example
npm run build -- --theme example --interfaces flow,admin --out dist/custom.css
npm run check
```

Add unit tests under `themes/<id>/tests/*.test.mjs`. The shared suite discovers these automatically. The [frontend harness](tests/frontend.mjs) loads the pinned release with synthetic data. If the same interactions apply, run the shared [flow and personal page](tests/browser.mjs) and [admin](tests/admin.mjs) suites with a [design configuration](themes/liquid-glass/tests/design.mjs). These suites expect a shared set of test roles, including primary colors, a filled button and a diagram node. Use [visual helpers](tests/visual.mjs) for computed contrast, screenshot capture and comparisons. Add the design's browser commands to the serial verification script in [package.json](package.json). Keep design-specific geometry and color expectations in its own tests.

Check light and dark modes, increased contrast, keyboard focus, reduced motion and narrow screens. Verify unselected interfaces and safe mode remain unchanged. Review screenshot changes before updating baselines. When upgrading authentik, review the web layer digest, template, API responses and supported versions together.

Finish with a theme README covering installation, rollback, limitations, licensing and before-and-after screenshots. Link it from the [collection](README.md) and commit the generated files alongside their source. Keep private data, account credentials and live screenshots out of fixtures.
