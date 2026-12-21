---
"@tibeb-ui/themes": minor
"@tibeb-ui/ui": minor
"@tibeb-ui/navigation": patch
---

A refreshed default look: the new **Neutral** preset and refined components.

**Themes**

- New `neutral` preset, now the default for `createTheme()` and `ThemeProvider`: near-black on white, quiet grays, one blue accent, Geist and Geist Mono. Like every preset, it passes the WCAG 2.2 AA contrast audit in light and dark mode. Pass `preset: "modern-saas"` to keep the previous default.
- Font stacks also accept self-hosted variable fonts registered as `"<Family> Variable"` (fontsource), so `"Geist"` finds `"Geist Variable"` too.

**UI**

- Button: rounded-lg corners, a one-pixel press, `xs` and `icon-xs` sizes, tighter padding next to icons, and `data-variant` / `data-size` attributes for styling from a parent. The `secondary` variant is now a quiet tinted fill (it was a solid fill); `outline` uses the border color.
- Text fields and select triggers: on focus the border takes the ring color (checked for 3:1 contrast) with a soft halo; invalid fields get a destructive halo; disabled fields get a muted fill. Windows High Contrast still shows a focus outline.
- Badges are pill-shaped. Card titles use the base text size. Menus and popovers use rounded-lg panels with rounded-md items.

**Navigation**

- Segmented tabs: a slimmer track and a soft shadow on the active tab.
