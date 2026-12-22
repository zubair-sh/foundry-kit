---
"@foundry-kit/ui": minor
---

Theme overrides from JS: `defineTheme({ colors, radius, font, …lightDarkOptions })` and `<FoundryProvider theme={theme}>`. List only what differs from the kit; each color takes one value or a `{ light, dark }` pair. The provider writes the CSS variables into `<head>`. `themeCss(theme)` returns the same CSS for use outside React. Existing `theme` options (defaultTheme, storageKey…) keep working.
