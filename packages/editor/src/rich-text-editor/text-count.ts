// Closing tags of block elements, and line breaks, end a line of text. Without the break,
// "<p>Selam</p><p>world</p>" would read as the single word "Selamworld".
const BLOCK_END =
  /<(?:br|hr|\/(?:p|div|li|h[1-6]|blockquote|pre|td|th|tr|dt|dd|figcaption))\b[^>]*>/gi;

/** The plain text of editor HTML, one line per block. Entities are decoded. */
export function htmlToText(html: string): string {
  const marked = html.replace(BLOCK_END, "$&\n");
  if (typeof DOMParser === "undefined") {
    return marked
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&");
  }
  return new DOMParser().parseFromString(marked, "text/html").body.textContent ?? "";
}

function segmenter(granularity: "grapheme" | "word"): Intl.Segmenter | null {
  return typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity })
    : null;
}

/**
 * Characters a reader would count, line breaks excluded. Counts graphemes, so an emoji or a
 * letter with a combining mark is one character.
 */
export function countCharacters(text: string): number {
  const flat = text.replace(/\n/g, "");
  const graphemes = segmenter("grapheme");
  if (!graphemes) return Array.from(flat).length;
  let count = 0;
  for (const _ of graphemes.segment(flat)) count += 1;
  return count;
}

/** Words in the text, in any script: Amharic words split by spaces or the Ethiopic wordspace ፡. */
export function countWords(text: string): number {
  const words = segmenter("word");
  if (!words) return text.split(/[\s፡]+/).filter(Boolean).length;
  let count = 0;
  for (const segment of words.segment(text)) if (segment.isWordLike) count += 1;
  return count;
}
