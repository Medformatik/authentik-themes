# Adding a theme

A theme lives under `themes/<id>/`. The build discovers each folder from its `theme.json`. Use a short lowercase ID with optional hyphens. See [Liquid Glass](themes/liquid-glass/) for a system-font design with embedded artwork and [Material You](themes/material-you/) for a bundled font and generated palette.

## What belongs where

| Location | Responsibility |
| --- | --- |
| `themes/<id>/` | Theme metadata, generator, assets, design tokens, CSS, screenshots, documentation and visual assertions |
| [shared/authentik.js](shared/authentik.js) | Interface selection, safe mode and CSS containers across shadow roots |
| [shared/contrast.js](shared/contrast.js) | Contrast ratios for opaque hex and computed RGB colors |
| [builder/](builder/) | Shared configurator, captured layouts, gallery, controls and offline packaging |
| [scripts/](scripts/) | Discovery, command-line options, preset ownership and output checks |
| [tests/](tests/) | Release assets, example API responses, shared browser and screenshot helpers |
| [docs/stock/](docs/stock/) | Original screenshots by authentik release |
| [dist/](dist/) | Generated files ready for users |

Keep layout, colors, typography, interaction styling and assets together in the design folder. Move behavior into shared code when another design has a concrete use for it.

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

## 3. Include a design in the configurator

Set `builder` to a unique HTML filename to opt in. Each filename is a compatibility entry point into the same [app](builder/app.js). Its initial theme comes from the filename unless a shared link provides one. The [packager](builder/bundle.mjs) imports the same generator as the CLI, embeds the design assets and merges the license notices. Keep the generator browser-compatible. Export `defaultSeed` and support the shared export options. Add design-specific swatches, artwork and optional controls to the shared UI as needed.

All designs in the configurator use the same pinned authentik version. Provide the captures listed in [the gallery manifest](builder/screens.mjs) under `themes/<id>/screenshots/`, with matching original images under `docs/stock/<authentik version>/`. The online app loads images as needed. Each offline download embeds the same 2× WebP images. Changes to a design or a capture require rebuilding both offline entry points.

Run `npm run build` and `npm run test:builder`. This checks the generated downloads, sharing, gallery, clipboard fallback, interface combinations and preview layout. To repeat the suite in another installed engine, run `node tests/builder.mjs webkit` or `node tests/builder.mjs firefox` after packaging. Review the configurator screenshots in `.cache/config-*.png` before updating documentation.

### Refresh the preview and gallery

Install the matching Chromium headless shell with `npx playwright-core install chromium --only-shell` if needed. The [release harness](tests/assets.mjs) verifies and caches the pinned public frontend. [Sample data](tests/showcase.mjs) and [scene setup](scripts/scenes.mjs) are shared by the preview and gallery. Use fictional data only.

1. When updating the frontend or sample layouts, run `npm run capture:preview`. Inspect the scriptless component trees, styles, icons and [license notices](builder/captures/). The capture script removes active forms and external dependencies, deduplicates styles and writes a gzip archive. The browser restores the shadow roots inside an inert sandbox and applies the generated CSS.
2. Run `npm run capture:gallery` with current `dist/*-all.css` files. For a subset use `npm run capture:gallery -- login login-mobile`, or set `DESIGN=liquid-glass` to limit the run to one design. The gallery images are separate from the PNG regression baselines. Review the stock and themed results together.
3. Run `npm run build` and `npm run verify`. The latter includes `npm run test:preview`, which compares both designs with fresh Chromium renders at desktop and phone sizes. Differences over 22 in any RGB channel count as changed pixels. More than 1% fails the comparison. Inspect failed pairs under `.cache/`.

### GitHub Pages

[Pages verification](.github/workflows/pages.yml) runs the unit tests, compares generated files and checks the packaged site in Chromium. Pull requests have read access only. Verified pushes and manual runs on `main` publish the artifact from `.cache/pages/` to [GitHub Pages](https://medformatik.github.io/authentik-themes/). The [site script](scripts/site.mjs) recreates that directory and copies only registered downloads and gallery assets. Local custom CSS, test fixtures and dependency caches stay out of the site. Forks can update the share destination in [state.js](builder/state.js) and enable GitHub Actions as their Pages source.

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
