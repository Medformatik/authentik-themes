# Material You for authentik

## Brief

Build the proposed reusable Brand stylesheet for authentik 2026.11.0. A person should recognise the same space when they sign in, prove their identity, launch an app or change settings. The operator should be able to choose a brand color offline and deploy the result by pasting a single file. Keep the administration interface available in its original styling. Keep development sequential and inexpensive on a busy Mac.

## Decisions and tradeoffs

The earlier proposal selected custom CSS. That keeps authentik responsible for rendering challenges, managing sessions, autofill, passkeys, validation, translation, recovery and policy choices. A separate [Flow Executor client](https://api.goauthentik.io/flow-executor/) gives complete control over widgets but must implement each challenge and fallback. A fork also takes on upstream security and build maintenance. Neither is necessary to deliver this visual design.

Decisions for this build are a violet seed by default, classic Material 3 geometry like the initial concept, four quick palettes and a custom seed, an offline configurator, and a quiet option for deployments that supply artwork. The configurator is a separate local tool. No JavaScript, imports, trackers or remote resources are added to the sign-in page. The default brand logo, locale, footer, support links and application icons remain operator-controlled. The decorative background uses CSS so it can reflect both the palette and the active scheme. Keep server-rendered fallback, safe mode, admin, emails, third-party frames and OS dialogs outside the target. An Android wallpaper palette cannot reliably be read from CSS. Generate Material You roles per Brand at build time.

## Research and visual system

Google's [token hierarchy](https://material-web.dev/theming/material-theming/) separates references, system roles and component decisions. Use [Material Color Utilities](https://github.com/material-foundation/material-color-utilities/blob/main/dev_guide/creating_color_scheme.md) with one HCT source and SchemeTonalSpot for light and dark plus higher contrast. Pin the 2021 specification for the classic system. The source is not guaranteed to be the final primary. Starting references for violet are seed #6750A4, light paper #FEF7FF, dark paper #141218, light ink #1D1B20, dark ink #E6E0E9 and light primary container #EADDFF. The algorithm owns actual output. Use [paired on-colors](https://material-web.dev/theming/color/) throughout. Assign error to invalid and destructive states, secondary container to selected items, primary to the main action. Keep structural edges calmer than input outlines. Adjust ink and outlines when testing actual adjacent containers reveals insufficient contrast.

The concrete references below come from the pinned [Material Web system and component tokens](https://github.com/material-components/material-web/tree/cb209f390b93fbcdcf00935d061255b6796ad1a7/tokens/versions/v0_192). Reference classical Web values so updates to Expressive components do not silently change the theme.

| Element | Implementation decision |
| --- | --- |
| Typography | Roboto variable Latin with system and local script fallbacks. Headline small 24/32 regular, title medium 16/24 medium, body large 16/24 regular, body medium 14/20 regular, label large 14/20 medium, supporting label 12/16. Use rem and preserve monospace codes and icon fonts. |
| Shape | 4 px fields, 8 px compact controls, 12 px app cards, 16 px groups, 28 px authentication panels and dialogs, fully rounded common actions and search. |
| Actions | Filled main action, outlined alternative, tonal selections, text links. Target 48 px for flow controls instead of a 40 px visual button with a separate invisible hit area. Keep destructive decisions distinct. |
| Fields | 56 px comfortable input, 1 px outline and 2 px focus edge. Keep existing labels visible, including when filled. Use a single outline around joined password controls. Never overlay guessed labels on translated placeholders. |
| States | 8% hover and 12% press/focus state layers, 12% disabled fill and 38% disabled ink. Add visible focus independent of fill. No synthetic click handlers. Use 150 ms standard easing for feedback and turn added transitions off for reduced motion. |
| Depth | Prefer tonal containers. Reserve restrained shadow for floating menus, modal surfaces and hovered cards. Ensure sufficient foreground contrast on each surface in each scheme. |

[Adaptive window sizes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes) inform a compact layout below 600 CSS px. Keep short landscape views scrollable. Use logical properties, let longer translations wrap and avoid restructuring fields. Layout sketch follows.

    Stacked flow                       User library
    locale                    tools    brand                   account
            brand mark                  Applications       search  view
            heading                     group label
            user and supporting text    [app] [app] [app] [app] ...
            left-aligned field(s)       group label
            primary / alternatives      [app] [app] ...
            recovery / enrollment
            site links

A generic dashboard would add noisy decoration to every panel. Put the recognizable detail in large, cropped, overlapping tonal arcs framing the login panel. Leave the working area uncluttered. Preserve authentik's alternate left, right and sidebar layouts. Follow existing grid/list choices in the library. Style the user shell, search, cards, profile tabs, credentials, tables, dialogs, alerts and drawers as one system. Preserve MFA QR readability, warnings, consent lists, the difference between allow and deny, selected state and native high-contrast controls.

## Integration evidence

* [Brand configuration](https://docs.goauthentik.io/customize/branding/) is per domain. The [server](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/authentik/brands/utils.py#L72-L91) escapes HTML-sensitive characters when embedding CSS. Do not rely on child combinators, ampersand nesting or range comparisons in that copy. Safe-mode sessions suppress custom CSS.
* [Cascade layers](https://docs.goauthentik.io/developer-docs/frontend/cascade-layers/) and [AKElement](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/web/src/elements/Base.ts#L256-L284) explain why selectors within a shadow root can work. A document ancestor selector alone cannot reach through nested roots. Use a named inline-size query container on the document only when it contains the flow or user interface. Shared selectors live inside its query. Admin and unrelated documents must have no active rules. Test that boundary even for modals.
* The [generated theme](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/web/src/styles/global/theme/generated/theme.css#L323-L352) has longer names than the design guide. The [mode sheet](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/web/src/styles/global/mode/mode.css#L101-L104) reassigns primary. The earlier isolated button test confirmed this difference. Map Material roles to both layers and check computed states.
* Use the [executor parts](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/web/src/flow/FlowExecutor.ts#L461-L493) and [library exports](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/web/src/user/LibraryPage/ak-library.ts#L119) before internal classes. The [password stage](https://github.com/goauthentik/authentik/blob/0973e7e14c9c021f68d9bd30abea6dceb076a70a/web/src/flow/stages/password/PasswordStage.ts) needs targeted control styles. Regression tests guard these upgrade-sensitive details.
* Existing [Glassmorphism](https://github.com/VULGA01/Authentik-Login-theme-Glassmorphism), [Frosted](https://github.com/iUnstable0/authentik-frosted-theme) and [Minimalistic](https://github.com/RatzzFatzz/minimalistic-authentik-theme) themes demonstrate breadth, admin isolation and dual schemes. The [2025.12 breakage](https://github.com/VULGA01/Authentik-Login-theme-Glassmorphism/issues/5) argues for testing against pinned release assets. No community CSS is imported.

## Acceptance

Use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) as the reference for normal text at 4.5:1, meaningful boundaries at 3:1, reflow at 320 CSS px, visible focus, bypassing memory tests via paste and password managers, and [Material touch guidance](https://developer.android.com/guide/topics/ui/accessibility/apps). Verify both schemes with synthetic identities, high contrast, reduced motion, narrow and desktop screens. Capture unthemed and themed screens with the same sample data. Keep evidence distinct from a real credential exchange or a complete accessibility audit.

Use the 44.6 MB web layer from the official release in an isolated browser with locally fulfilled API responses. This avoids starting background workers, a database or a listening server. Run one browser and one page at a time at reduced process priority. Revisit a capped local instance only if the release harness cannot answer a material question and host load permits it.
