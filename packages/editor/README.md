# @tibeb-ui/editor

Rich text editing for TIBEB: a themed, accessible TinyMCE integration that joins Field and native forms.

Part of [TIBEB (ጥበብ)](https://github.com/Hailemariyam/tibeb), a React 19, TypeScript and Tailwind CSS v4 design system. See the [documentation and live examples](https://hailemariyam.github.io/tibeb/).

## Install

```sh
pnpm add @tibeb-ui/editor
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb-ui/themes/tailwind.css";
@import "@tibeb-ui/ui/styles.css";
@import "@tibeb-ui/editor/styles.css";
```

## Usage

```tsx
import { RichTextEditor } from "@tibeb-ui/editor";
```

## TinyMCE license

The editor is built on [TinyMCE](https://www.tiny.cloud/), which has its own license. `RichTextEditor` requires a `licenseKey`: pass `"gpl"` to use TinyMCE under the GNU GPL v2 or later, or a commercial key from Tiny. The MIT license below covers TIBEB's code only.

## License

[MIT](https://github.com/Hailemariyam/tibeb/blob/main/LICENSE)
