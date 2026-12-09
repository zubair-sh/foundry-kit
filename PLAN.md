# foundry-kit Plan

Dec 10, 2026 · @Zubair

## Purpose

foundry-kit is the shared foundation for every product, starting with fulfillx. It provides one theme, one set of UI components, common utilities and shared TypeScript settings, published to npm so any project can install them.

## Outcomes

1. **A themeable design system.** Apps can restyle every component by overriding a small set of design tokens (colors, radius, font) without touching component code. Light and dark mode work out of the box.
2. **A reusable component library.** Common UI primitives (buttons, inputs, dialogs, menus, selects, cards, toasts and so on) plus form-ready composites such as a labeled field with error display and a password input.
3. **Shared utilities.** Formatting for money, numbers, dates and relative time that respects the user's locale; string helpers; a typed result pattern for error handling; and class-name merging for styling.
4. **Shared project settings.** One strict TypeScript configuration that every package and app extends.
5. **Reliable releases to npm.** Versioned packages with changelogs, released automatically from the main branch, with a way to try unreleased changes in an app before a real release.
6. **A preview playground.** A private app to view and test every component before it is released.

## Requirements

### Independence

- The kit must never depend on any product, on Supabase or on a translation library.
- Components contain no hard-coded user-facing text; every label comes from the consuming app.
- React is supplied by the consuming app, so there is only ever one copy of it.

### Theming

- All visual styling comes from design tokens; components use no fixed colors.
- Apps can override any token, and later each storefront can have its own brand colors.
- Light, dark and system themes, with a toggle the user can control.

### Right-to-left support

- Every component displays correctly in right-to-left languages such as Urdu: layout, spacing and directional icons flip.
- Each component is checked in light, dark and right-to-left mode before release.

### Utilities

- Utilities work on both server and client, with no UI dependencies.
- Money is handled as whole minor units (paisa, cents) to avoid rounding errors; the default currency is PKR.

### Packaging and releases

- Packages: `ui`, `utils` and `config`, published under one npm scope (to be decided).
- Every release has a version number and a changelog entry; nobody publishes by hand.
- Packages stay on version 0.x until the API settles, so breaking changes never install by surprise.
- Unreleased changes can be shared as test (canary) builds that never become the default version.
- npm credentials are handled securely, preferably without stored tokens.

### Quality

- Strict type checking passes on every package.
- Type definitions ship with each package, so apps get full autocompletion.

## Out of scope

- Authentication, data access and translations (these belong to each app).
- Product-specific screens or business logic.

## Done when

- [ ] The theme, light/dark mode and token overrides work in the playground
- [ ] Core components and the field and password composites are available and checked in RTL
- [ ] Utilities and shared TypeScript settings are available
- [ ] The npm scope exists and the first release is published through the automated flow
- [ ] fulfillx can install the packages from npm

## Later

- More composites as products need them: loading spinner, empty state, page header, confirmation dialog, data table.
