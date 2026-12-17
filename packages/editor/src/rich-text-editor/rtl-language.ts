/**
 * TinyMCE mirrors its interface (toolbar order, menus, dialogs) only when the active language
 * is right to left. The bundle registers this language, which keeps the English strings and
 * marks the interface as right to left. It lives here so RichTextEditor can name it without
 * importing the large bundle.
 */
export const RTL_LANGUAGE = "en_rtl";
