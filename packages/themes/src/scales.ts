import type {
  Density,
  Elevation,
  RadiusPreset,
  ResolvedThemeMode,
  ThemeDensityTokens,
  ThemeLayout,
  ThemeShadows,
} from "@tibeb-ui/core";

export const radiusScale: Readonly<Record<RadiusPreset, string>> = {
  none: "0px",
  small: "0.25rem",
  medium: "0.5rem",
  large: "0.75rem",
  xl: "1rem",
};

export const densityScale: Readonly<Record<Density, Omit<ThemeDensityTokens, "density">>> = {
  compact: {
    controlHeightSm: "1.75rem",
    controlHeightMd: "2rem",
    controlHeightLg: "2.25rem",
    cardPadding: "1rem",
    pageGutter: "1rem",
    sectionGap: "1.5rem",
  },
  comfortable: {
    controlHeightSm: "2rem",
    controlHeightMd: "2.25rem",
    controlHeightLg: "2.5rem",
    cardPadding: "1.5rem",
    pageGutter: "1.5rem",
    sectionGap: "2rem",
  },
  spacious: {
    controlHeightSm: "2.25rem",
    controlHeightMd: "2.75rem",
    controlHeightLg: "3.25rem",
    cardPadding: "2rem",
    pageGutter: "2rem",
    sectionGap: "3rem",
  },
};

export const defaultLayout: Readonly<ThemeLayout> = {
  containerWidth: "80rem",
  contentWidth: "48rem",
  sidebarWidth: "16rem",
  sidebarCollapsedWidth: "4rem",
  headerHeight: "4rem",
  breakpoints: { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 },
};

/** [offset-x, offset-y, blur, spread, alpha] in px / 0–1. */
type ShadowLayer = readonly [number, number, number, number, number];

const elevationLayers: Readonly<Record<Elevation, Record<keyof ThemeShadows, ShadowLayer[]>>> = {
  flat: {
    xs: [],
    sm: [],
    md: [[0, 2, 4, 0, 0.06]],
    lg: [[0, 8, 16, -4, 0.1]],
    xl: [[0, 16, 32, -8, 0.14]],
  },
  soft: {
    xs: [[0, 1, 2, 0, 0.05]],
    sm: [
      [0, 1, 3, 0, 0.1],
      [0, 1, 2, -1, 0.1],
    ],
    md: [
      [0, 4, 6, -1, 0.1],
      [0, 2, 4, -2, 0.1],
    ],
    lg: [
      [0, 10, 15, -3, 0.1],
      [0, 4, 6, -4, 0.1],
    ],
    xl: [
      [0, 20, 25, -5, 0.1],
      [0, 8, 10, -6, 0.1],
    ],
  },
  raised: {
    xs: [[0, 1, 2, 0, 0.08]],
    sm: [
      [0, 1, 3, 0, 0.14],
      [0, 2, 6, -1, 0.1],
    ],
    md: [
      [0, 4, 10, -2, 0.16],
      [0, 2, 4, -2, 0.1],
    ],
    lg: [
      [0, 12, 24, -6, 0.18],
      [0, 4, 8, -4, 0.1],
    ],
    xl: [
      [0, 24, 48, -12, 0.25],
      [0, 8, 16, -8, 0.12],
    ],
  },
};

const SHADOW_COLOR: Readonly<Record<ResolvedThemeMode, string>> = {
  light: "15 23 42",
  dark: "0 0 0",
};

/** Dark backgrounds need much stronger shadows for the same perceived depth. */
const SHADOW_ALPHA_FACTOR: Readonly<Record<ResolvedThemeMode, number>> = {
  light: 1,
  dark: 3,
};

function formatLayer([x, y, blur, spread, alpha]: ShadowLayer, mode: ResolvedThemeMode): string {
  const a = Math.min(0.6, alpha * SHADOW_ALPHA_FACTOR[mode]);
  const px = (n: number) => (n === 0 ? "0" : `${n}px`);
  return `${px(x)} ${px(y)} ${px(blur)} ${px(spread)} rgb(${SHADOW_COLOR[mode]} / ${+a.toFixed(3)})`;
}

export function createShadows(elevation: Elevation, mode: ResolvedThemeMode): ThemeShadows {
  const layers = elevationLayers[elevation];
  const build = (key: keyof ThemeShadows) =>
    layers[key].length === 0
      ? "none"
      : layers[key].map((layer) => formatLayer(layer, mode)).join(", ");
  return { xs: build("xs"), sm: build("sm"), md: build("md"), lg: build("lg"), xl: build("xl") };
}
