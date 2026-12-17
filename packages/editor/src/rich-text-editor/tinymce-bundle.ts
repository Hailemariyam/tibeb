/*
 * The self-hosted TinyMCE build that RichTextEditor loads on demand. Importing "tinymce" sets
 * the `tinymce` global, which the theme, model, icons, skins and plugins below register with.
 * Skins and content styles are bundled as JavaScript, so the editor never fetches files from a
 * CDN or Tiny Cloud: it works offline and under a strict Content Security Policy.
 *
 * This module is large (about 1.9 MB minified, 520 KB gzipped). RichTextEditor imports it
 * dynamically, so it is downloaded only when an editor first renders.
 */
import "tinymce";
import "tinymce/models/dom/model.js";
import "tinymce/themes/silver/theme.js";
import "tinymce/icons/default/icons.js";

import "tinymce/skins/ui/oxide/skin.js";
import "tinymce/skins/ui/oxide/content.js";
import "tinymce/skins/ui/oxide-dark/skin.js";
import "tinymce/skins/ui/oxide-dark/content.js";
import "tinymce/skins/content/default/content.js";
import "tinymce/skins/content/dark/content.js";

import "tinymce/plugins/advlist/plugin.js";
import "tinymce/plugins/autolink/plugin.js";
import "tinymce/plugins/charmap/plugin.js";
import "tinymce/plugins/code/plugin.js";
import "tinymce/plugins/fullscreen/plugin.js";
import "tinymce/plugins/image/plugin.js";
import "tinymce/plugins/link/plugin.js";
import "tinymce/plugins/lists/plugin.js";
import "tinymce/plugins/searchreplace/plugin.js";
import "tinymce/plugins/table/plugin.js";
import "tinymce/plugins/wordcount/plugin.js";

import type { TinyMCE } from "tinymce";
import { RTL_LANGUAGE } from "./rtl-language.js";

export { Editor } from "@tinymce/tinymce-react";

// English strings with a right-to-left interface, for right-to-left pages (see rtl-language.ts).
(globalThis as unknown as { tinymce: TinyMCE }).tinymce.addI18n(RTL_LANGUAGE, { _dir: "rtl" });
