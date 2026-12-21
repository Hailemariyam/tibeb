import { InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";
import { href } from "../router.js";

export function CarouselPage() {
  return (
    <DocPage
      eyebrow="Data display"
      title="Carousel"
      description="A row of cards or images that moves one step at a time, by swiping, with buttons, dots or the arrow keys. Built on Embla Carousel."
    >
      <ImportSection
        code={`import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@tibeb-ui/data-display";`}
      />
      <Section
        title="Products"
        description="Three cards per view on wide screens, two on tablets and one on phones, with the buttons in the header (placement inline). Tab into a card and the carousel brings it into view."
      >
        <Example name="carousel/products" />
      </Section>
      <Section
        title="Sizes"
        description="A basis class on each item sets how many show at once. slidesToScroll auto moves a whole page; the gap is a negative start margin on the content and the same padding on the items."
      >
        <Example name="carousel/sizes" />
      </Section>
      <Section
        title="Vertical"
        description="orientation vertical stacks the slides. Give the content a height; the up and down arrows move it."
      >
        <Example name="carousel/vertical" />
      </Section>
      <Section
        title="Dots and the API"
        description="CarouselDots shows one dot per stop. setApi hands you the Embla instance: read the selected slide, listen for select, or move it from your own controls."
      >
        <Example name="carousel/api" />
      </Section>
      <Section
        title="Right to left"
        description="Inside a right-to-left scope the slides run from the right, the chevrons flip and the left arrow moves forward. labels translates every name and announcement."
      >
        <Example name="carousel/rtl" />
      </Section>
      <Section title="Carousel or image gallery?">
        <Prose>
          <p>
            Use a carousel to move through a set of cards in place: products, testimonials, events.
            The slides can hold anything, including links and buttons, and several can share the
            view.
          </p>
          <p>
            Use the <a href={href("/components/image-gallery")}>Image gallery</a> to show photos: it
            lays every thumbnail out in a grid at once and opens a full-screen lightbox with
            captions, a counter and a strip of thumbnails. Nothing is hidden behind a button, which
            suits browsing and comparing pictures better.
          </p>
          <p>
            Carousels hide most of their content, so put what matters most first and do not rely on
            visitors reaching the last slide. If you add an autoplay plugin, give it a visible pause
            button and stop it when focus or the pointer is inside.
          </p>
        </Prose>
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Carousel props"
          rows={[
            {
              name: "aria-label",
              type: "string",
              description: "Names the carousel region, such as New arrivals.",
            },
            {
              name: "opts",
              type: "EmblaOptions",
              description:
                "Embla options: loop, align, slidesToScroll, startIndex, dragFree and more. The direction follows the scope unless set here.",
            },
            {
              name: "plugins",
              type: "EmblaPlugin[]",
              description: "Embla plugins, such as autoplay, auto height or wheel gestures.",
            },
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: '"horizontal"',
              description: "Slides side by side or stacked.",
            },
            {
              name: "setApi",
              type: "(api) => void",
              description:
                "Receives the Embla instance: scrollTo, selectedScrollSnap, scrollSnapList, on and off.",
            },
            {
              name: "labels",
              type: "Partial<CarouselLabels>",
              description:
                "previous, next, slide, announcement, dots and goTo, for translation. slide and announcement are functions of the position and total.",
            },
          ]}
        />
        <PropsTable
          caption="CarouselContent and CarouselItem props"
          rows={[
            {
              name: "className",
              type: "string",
              description:
                "On CarouselContent, the row: set the gap with -ms-* (-mt-* when vertical). On CarouselItem, the slide: set basis-* and the matching ps-* (pt-*).",
            },
            {
              name: "viewportClassName",
              type: "string",
              description: "CarouselContent only: classes for the clipping viewport.",
            },
            {
              name: "aria-label",
              type: "string",
              default: '"2 of 5"',
              description: "CarouselItem only: replaces the position as the slide's name.",
            },
          ]}
        />
        <PropsTable
          caption="CarouselPrevious and CarouselNext props"
          rows={[
            {
              name: "placement",
              type: '"outside" | "inside" | "inline"',
              default: '"outside"',
              description:
                "Beside the slides (leave room with margin or padding), over their edges, or where you render it.",
            },
            {
              name: "variant / size",
              type: "ButtonVariant · ControlSize",
              default: '"outline" · "sm"',
              description: "The look and size of the round button.",
            },
            {
              name: "label",
              type: "string",
              description: "The accessible name. Defaults to labels.previous or labels.next.",
            },
          ]}
        />
        <PropsTable
          caption="CarouselDots props"
          rows={[
            {
              name: "className",
              type: "string",
              description:
                "Classes for the row of dots. It renders nothing when there is only one stop.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          <>
            The carousel is a region with{" "}
            <InlineCode>aria-roledescription=&quot;carousel&quot;</InlineCode>: name it with
            aria-label. Each slide is a group with the slide role description, named by its
            position, such as 2 of 5.
          </>,
          "A polite live region reads Slide 2 of 5 when the slide changes, whichever way it moved.",
          "With focus inside, the left and right arrows (up and down when vertical) move one step, and Home and End jump to the ends. Keys typed into a field or a slider inside a slide are left alone.",
          "At the ends the previous and next buttons are aria-disabled and dimmed but stay focusable, so pressing them repeatedly never drops focus.",
          "The dots are buttons named Go to slide 2 with a 24px target; the current one has aria-current and is drawn wider, so it does not depend on color.",
          "With reduced motion the buttons, dots and keys jump to the slide instead of scrolling. Dragging still follows the pointer.",
        ]}
      />
    </DocPage>
  );
}
