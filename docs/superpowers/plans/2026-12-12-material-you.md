# Material You Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver one pasteable stylesheet, a portable palette builder and reproducible browser checks for authentik 2026.11.0.

**Architecture:** Compile roles once per seed with Material Color Utilities. Share the pure generator between Node and a bundled offline HTML tool. Use CSS inheritance and an interface-specific container to scope all component styling across Lit roots.

**Tech Stack:** Node 22+, npm lockfile, esbuild, Material Color Utilities, Fontsource Roboto and Playwright. No theme runtime dependencies.

**Spec:** [Design, research and acceptance criteria](../specs/2026-12-12-material-you-design.md)

## Global Constraints

Keep development serial, one page at a time. Pin the 2026.11.0 frontend. Use CSS only in Brands. Do not remove security messages, controls, original links, QR codes or focus cues. Respect high contrast, reduced motion, narrow windows and the built-in mode. Keep admin unchanged. No listening development server, real credentials or external publication.

## Review Focus

- Very pale, gray, saturated and dark seeds must produce legible pairs in both modes.
- The same button in an admin shadow tree must stay stock.
- Long localized text, errors and password visibility must survive 320 px and short viewports.
- Provider choices, MFA and destructive consent actions must remain identifiable and operable.
- Offline downloads must reproduce CLI bytes for the same configuration, including font and background choices.

## Tasks

### Task 1: Generator and constraints

Files in `src/theme.js`, `scripts/build.mjs`, `tests/theme.test.mjs`, package metadata and `src/styles/`. Build `createTheme({seed, font, backdrop}, assets)` returning CSS. Bundle the same module for Node and the local tool to resolve upstream extensionless imports.

- [x] Add failing tests for six-digit seed validation, role contrast without rounding, determinism, document escaping, scopes and no remote requests. Run `npm test` before implementation.
- [x] Implement paired normal and increased-contrast schemes, local Roboto with OFL notice, optional system font and background, CSS assembly and CLI output. Preserve the default artifact when generating a separate seed.
- [x] Run `npm test`, build twice, compare bytes and commit.

### Task 2: Released frontend harness

Files in `tests/assets.mjs`, `tests/frontend.mjs` and `tests/browser.mjs`. Verify and cache the pinned public web layer. Reproduce the server's HTML data and CSS embedding. Serve sample challenges and user responses only inside the page's isolated request handler.

- [x] Load stock flow and library screens with the matching compiled entrypoints. Check form and app markup and record before screens.
- [x] Write failing checks for M3 computed styles inside shadow roots, joined password controls, alternate stages, navigation, layout bounds, focus, admin isolation and user settings.
- [x] Run `npm run test:browser` with a single browser and confirm the missing styling fails for the expected reason.

### Task 3: Scope, controls and authentication

Files in `src/styles/base.css`, `controls.css` and `flow.css`. Define the bridge, feedback and layouts used by the assembly function.

- [x] Scope both global token mappings and shared controls, handle dark overrides and keep admin stock.
- [x] Build login panel and backdrop, locale control, fields, buttons, provider and MFA choices, code inputs, warning/error states, recovery, enrollment and consent treatment.
- [x] Check real stage renders, keyboard and reveal controls, 320 px reflow, translations, short landscape, high contrast and reduced motion. Correct observed defects and commit.

### Task 4: Authenticated surfaces

Files in `src/styles/user.css` and browser fixtures.

- [x] Check stock library layout, search, profile and security tabs. Implement header, search, application cards, tabs, drawers, tables, dialogs and settings controls without changing placement decisions.
- [x] Verify keyboard use and text at narrow and desktop sizes and compare admin styles. Run the accumulated browser suite and commit.

### Task 5: Portable configurator and handoff

Files in `src/builder.html`, `src/builder.js`, `scripts/build.mjs`, `dist/`, `README.md`, `docs/screens/` and `tests/`.

- [x] Add a failing offline check for seed selection and byte-identical download. Implement light/dark previews, color entry, font and backdrop settings, copy and download. Keep preview inert and label its scope.
- [x] Record representative real-component screenshots, compare with approved local baselines and document repeatable commands, limits, dependency notices, deployment and rollback.
- [x] Verify a clean build with `npm ci`, `npm run build`, `npm test` and `npm run test:browser` sequentially. Review generated content and Git state. Bundle accessible local artifacts, commit and report the evidence and gaps.
