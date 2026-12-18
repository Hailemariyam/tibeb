import { InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function ImageGalleryPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Image gallery"
      description="A grid of thumbnails that opens a lightbox with the image at full size, its caption, a counter, previous and next buttons and a strip of thumbnails."
    >
      <ImportSection
        code={`import { ImageGallery, type GalleryImage } from "@tibeb-ui/data-display";`}
      />
      <Section
        title="Product photos"
        description="Thumbnails load lazily and fit as many columns as the width allows. In the lightbox, the arrow keys, the buttons, the strip or a swipe move between images; Escape returns to the thumbnail of the image last shown."
      >
        <Example name="image-gallery/products" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="ImageGallery props"
          rows={[
            {
              name: "images",
              type: "GalleryImage[]",
              description:
                "Each has src and alt, and optional thumbnailSrc, srcSet, sizes, caption, width, height and id.",
            },
            {
              name: "aria-label",
              type: "string",
              description: "Required. Names the gallery and titles the lightbox.",
            },
            {
              name: "aspectRatio",
              type: "string",
              default: '"4 / 3"',
              description: "Shape of the thumbnails. Images are cropped to fill it.",
            },
            {
              name: "minThumbnailWidth",
              type: "string",
              default: '"10rem"',
              description: "The smallest thumbnail width; columns are fitted to it.",
            },
            {
              name: "showCaptions",
              type: "boolean",
              default: "false",
              description: "Show captions under the thumbnails too.",
            },
            {
              name: "showThumbnailStrip",
              type: "boolean",
              default: "true",
              description: "Show the strip of thumbnails in the lightbox.",
            },
            {
              name: "onIndexChange",
              type: "(index: number | null) => void",
              description: "The image shown in the lightbox, or null when it closes.",
            },
            {
              name: "labels",
              type: "Partial<ImageGalleryLabels>",
              description: "Button names, counter and announcements, for translation.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            <InlineCode>alt</InlineCode> is required: it names each thumbnail button and is read as
            the lightbox moves. Describe what the image shows; put prices and credits in the
            caption.
          </>,
          "The lightbox is a dialog titled by the gallery's name. Focus starts on Next and stays inside until it closes.",
          "Each move is announced as “Image 3 of 8” with the alt text. Left and Right swap in right-to-left languages.",
          "Hover zoom and the fade between images are turned off when the user prefers reduced motion.",
        ]}
      />
    </DocPage>
  );
}
