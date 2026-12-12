# Liquid Glass design notes

## Direction

Apple calls the material [Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/). This independent web interpretation targets authentik 2026.11.0. The sign-in steps should feel like a focused task, personal pages like an app launcher and Settings, and administration like a Mac desktop workspace. Keep the authentik Brand and all real account actions identifiable. No Apple marks, copied wallpapers, bundled SF fonts, device frames or imitation operating system prompts.

The [2025 design system session](https://developer.apple.com/videos/play/wwdc2025/356/) describes concentric geometry and a separate control layer. The [2026 platform update](https://developer.apple.com/videos/play/wwdc2026/102/) changes some details worth following. Use a uniform toolbar, an edge-aligned sidebar with accent-colored symbols, a sharper outer edge, a light inner reflection and more diffusion. Let the person generating the CSS choose material density. This is a local design setting. CSS has no direct access to Apple's system tint slider.

## Composition

```text
Sign-in                          Personal pages             Administration
(language)                       Brand          actions     Brand   | Page          tools
     original wave artwork       Applications    search     Section | Search      filter
      +--------------------+     Collection                 > Item  | Create  Refresh
      | Brand              |     icon   icon   icon         Section |-------------------
      | Task               |     name   name   name         Section |     data rows
      | Label              |                                Section |      …
      | [                  ]     Account settings           Section |-------------------
      | (     Continue     )     Selection | Details                |   Pagination
      | Supporting actions |     Sessions  | [form]
      +--------------------+     Consent   | Save
          (footer links)
```

A first idea of frosting every group would leave no stable reading surface and little distinction between controls and data. Reserve the strongest optical treatment for the language control, toolbar, navigation, popovers and task sheet. Use an opaque field inside the sheet. No background filters on individual application icons, rows, charts or nested cards. Smaller curves follow the enclosing shape and its insets. Keep spacious actions round, secondary desktop controls compact and rectangular, and use an inset selection within a group of related choices.

- [Materials](https://developer.apple.com/design/human-interface-guidelines/materials) and [sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars) inform the hierarchy. Regular glass is appropriate over mixed content. Clear glass over text risks unreadable labels. Simulate depth with a bounded translucent fill, saturation, blur, directional edge lighting and a contact shadow. Native refraction, live sampling, gesture morphs and haptics are beyond Brand CSS.
- Use [system typography](https://developer.apple.com/design/human-interface-guidelines/typography) with optical sizing. Prominent 28–34 px titles, 16–17 px entry text and 13–15 px desktop controls are starting sizes in relative units. Leave room for enlarged text, long identities and translations. Keep headings and persistent labels leading-aligned. Center action text optically.
- [Color](https://developer.apple.com/design/human-interface-guidelines/color) and [Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode) inform semantic pairs. Start with ink #1d1d1f, grouped canvas #f2f2f7, paper #ffffff, dark canvas #111113, elevated dark #242427 and accent #0088ff. Derive separate link and filled-button colors with enough contrast for their actual surfaces. Keep warning, danger and success independent of tint.
- [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields) and [account management](https://developer.apple.com/design/human-interface-guidelines/managing-accounts) guide sign-in. Keep the primary action distinct, respond on press, preserve password reveal, available identity providers, recovery, autofill, one-time codes, QR and validation. Never suggest the user is signing into an Apple account.
- [Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars), [search](https://developer.apple.com/design/human-interface-guidelines/searching) and [lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) guide the library and admin screens. Give the app artwork room. Keep table headings, selected rows, filters, sorted columns and enabled actions distinct. Preserve local table scrolling and avoid page overflow. Keep keyboard navigation and disclosures under authentik control.
- [Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls), [sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) and [alerts](https://developer.apple.com/design/human-interface-guidelines/alerts) guide settings and transient tasks. Limit segments to small sets of related alternatives. Allow long navigation lists to scroll or reflow. Separate destructive actions from cancellation and retain the dimming backdrop.
- [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) informs 44 px touch targets for primary actions, smaller pointer targets, visible focus, contrast and motion. Test text at 4.5:1 or better on the lightest and darkest possible backdrops for the sheet. Provide opaque fallbacks for missing blur support, increased contrast and reduced transparency. Since [reduced transparency support varies](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-transparency), also offer solid output in the offline tool.

## Delivery plan

1. Share interaction scenarios across designs while keeping appearance assertions with each theme. Preserve the existing Material You downloads. Reuse the collection's Brand scopes, named containers, exporter and pinned release fixture.
2. Build the palette, controls, original self-contained artwork, sign-in, personal pages and admin workspace. Use the existing [authentik Brand](https://docs.goauthentik.io/customize/branding/) field. Existing community work such as [Glassy](https://github.com/karubits/authentik-glassy-theme) and [Frosted](https://github.com/iUnstable0/authentik-frosted-theme) illustrates the importance of checking selectors against the release. No external theme assets or code are required.
3. Ship three presets and an offline builder using the same generator. Include a preview of the material, appearance, accent, backdrop and interface selection. Guard exports when no interface is selected.
4. Inspect the released frontend with synthetic data. Review narrow and wide layouts, light and dark, zoom, forced colors, contrast, keyboard focus, motion, transparency, custom backgrounds, admin-only and safe mode. Run one page at a time, compare with stock captures and document browser limits.
