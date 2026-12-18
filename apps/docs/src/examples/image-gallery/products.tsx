import { ImageGallery, type GalleryImage } from "@tibeb-ui/data-display";

// Paths are relative to the page, so the gallery works wherever the docs are hosted.
const products: GalleryImage[] = [
  {
    src: "gallery/netela.svg",
    alt: "White cotton netela with a green, gold and red tibeb border and a fringed edge",
    caption: "Netela, handwoven in Shiro Meda. ETB 2,400.",
    width: 1200,
    height: 900,
  },
  {
    src: "gallery/gabi.svg",
    alt: "Three folded gabi wraps with blue, red and purple borders, stacked on a wooden bench",
    caption: "Gabi, four layers of cotton for the highland cold. ETB 5,800.",
    width: 1200,
    height: 900,
  },
  {
    src: "gallery/kemis.svg",
    alt: "White habesha kemis on a hanger with an embroidered front panel and hem",
    caption: "Habesha kemis with a hand-embroidered tibeb panel. ETB 14,500.",
    width: 1200,
    height: 900,
  },
  {
    src: "gallery/mesob.svg",
    alt: "Woven mesob basket with a domed lid in red, black and yellow zigzag rings",
    caption: "Mesob from Harar, woven from grass and dyed straw. ETB 3,200.",
    width: 1200,
    height: 900,
  },
  {
    src: "gallery/jebena.svg",
    alt: "Black clay jebena coffee pot beside three small steaming cups on a round tray",
    caption: "Jebena and sini set for the coffee ceremony. ETB 1,650.",
    width: 1200,
    height: 900,
  },
  {
    src: "gallery/scarves.svg",
    alt: "Five rolled cotton scarves in blue, green, gold, purple and red",
    caption: "Cotton scarves with a narrow border, five colors. ETB 950 each.",
    width: 1200,
    height: 900,
  },
  {
    src: "gallery/loom.svg",
    alt: "Wooden hand loom with a blue, gold and green tibeb border half woven",
    caption: "How it is made: the border is woven in as the cloth grows.",
    width: 1200,
    height: 900,
  },
  {
    src: "gallery/spices.svg",
    alt: "Three bowls seen from above holding red berbere, orange mitmita and brown korerima",
    caption: "Berbere, mitmita and korerima, ground in Merkato. From ETB 280.",
    width: 1200,
    height: 900,
  },
];

export default function ImageGalleryProducts() {
  return <ImageGallery aria-label="Shiro Meda market products" images={products} showCaptions />;
}
