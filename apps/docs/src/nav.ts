import { lazy, type ComponentType } from "react";

/** Loads a page on first visit, so each page and its examples become a separate chunk. */
function page<Name extends string>(
  load: () => Promise<Record<Name, ComponentType>>,
  name: Name,
): ComponentType {
  return lazy<ComponentType>(async () => ({ default: (await load())[name] }));
}

const AlertPage = page(() => import("./pages/alert.js"), "AlertPage");
const AspectRatioPage = page(() => import("./pages/aspect-ratio.js"), "AspectRatioPage");
const AvatarPage = page(() => import("./pages/avatar.js"), "AvatarPage");
const BadgePage = page(() => import("./pages/badge.js"), "BadgePage");
const BreadcrumbPage = page(() => import("./pages/breadcrumb.js"), "BreadcrumbPage");
const ButtonPage = page(() => import("./pages/button.js"), "ButtonPage");
const CardPage = page(() => import("./pages/card.js"), "CardPage");
const CheckboxPage = page(() => import("./pages/checkbox.js"), "CheckboxPage");
const ColorsPage = page(() => import("./pages/colors.js"), "ColorsPage");
const DialogPage = page(() => import("./pages/dialog.js"), "DialogPage");
const DropdownMenuPage = page(() => import("./pages/dropdown-menu.js"), "DropdownMenuPage");
const HeadingTextPage = page(() => import("./pages/heading-text.js"), "HeadingTextPage");
const IconButtonPage = page(() => import("./pages/icon-button.js"), "IconButtonPage");
const InstallationPage = page(() => import("./pages/installation.js"), "InstallationPage");
const IntroductionPage = page(() => import("./pages/introduction.js"), "IntroductionPage");
const LayoutPage = page(() => import("./pages/layout.js"), "LayoutPage");
const PaginationPage = page(() => import("./pages/pagination.js"), "PaginationPage");
const ProgressPage = page(() => import("./pages/progress.js"), "ProgressPage");
const RadioGroupPage = page(() => import("./pages/radio-group.js"), "RadioGroupPage");
const SelectPage = page(() => import("./pages/select.js"), "SelectPage");
const SeparatorPage = page(() => import("./pages/separator.js"), "SeparatorPage");
const ShapePage = page(() => import("./pages/shape.js"), "ShapePage");
const SkeletonPage = page(() => import("./pages/skeleton.js"), "SkeletonPage");
const SliderPage = page(() => import("./pages/slider.js"), "SliderPage");
const SpinnerPage = page(() => import("./pages/spinner.js"), "SpinnerPage");
const SwitchPage = page(() => import("./pages/switch.js"), "SwitchPage");
const TabsPage = page(() => import("./pages/tabs.js"), "TabsPage");
const TextFieldPage = page(() => import("./pages/text-field.js"), "TextFieldPage");
const ThemingPage = page(() => import("./pages/theming.js"), "ThemingPage");
const ToastPage = page(() => import("./pages/toast.js"), "ToastPage");
const TooltipPage = page(() => import("./pages/tooltip.js"), "TooltipPage");
const TypographyPage = page(() => import("./pages/typography.js"), "TypographyPage");

export interface NavItem {
  title: string;
  path: string;
  component: ComponentType;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const navigation: NavGroup[] = [
  {
    title: "Getting started",
    items: [
      { title: "Introduction", path: "/", component: IntroductionPage },
      { title: "Installation", path: "/getting-started/installation", component: InstallationPage },
      { title: "Theming", path: "/getting-started/theming", component: ThemingPage },
    ],
  },
  {
    title: "Foundations",
    items: [
      { title: "Colors", path: "/foundations/colors", component: ColorsPage },
      { title: "Typography", path: "/foundations/typography", component: TypographyPage },
      { title: "Shape & elevation", path: "/foundations/shape", component: ShapePage },
      { title: "Density & layout", path: "/foundations/layout", component: LayoutPage },
    ],
  },
  {
    title: "Actions",
    items: [
      { title: "Button", path: "/components/button", component: ButtonPage },
      { title: "Icon button", path: "/components/icon-button", component: IconButtonPage },
    ],
  },
  {
    title: "Forms",
    items: [
      { title: "Checkbox", path: "/components/checkbox", component: CheckboxPage },
      { title: "Input & Textarea", path: "/components/input", component: TextFieldPage },
      { title: "Radio group", path: "/components/radio-group", component: RadioGroupPage },
      { title: "Select", path: "/components/select", component: SelectPage },
      { title: "Slider", path: "/components/slider", component: SliderPage },
      { title: "Switch", path: "/components/switch", component: SwitchPage },
    ],
  },
  {
    title: "Data display",
    items: [
      { title: "Avatar", path: "/components/avatar", component: AvatarPage },
      { title: "Badge", path: "/components/badge", component: BadgePage },
      { title: "Card", path: "/components/card", component: CardPage },
      { title: "Heading & Text", path: "/components/heading-text", component: HeadingTextPage },
    ],
  },
  {
    title: "Feedback",
    items: [
      { title: "Alert", path: "/components/alert", component: AlertPage },
      { title: "Progress", path: "/components/progress", component: ProgressPage },
      { title: "Skeleton", path: "/components/skeleton", component: SkeletonPage },
      { title: "Spinner", path: "/components/spinner", component: SpinnerPage },
      { title: "Toast", path: "/components/toast", component: ToastPage },
    ],
  },
  {
    title: "Overlays",
    items: [
      { title: "Dialog", path: "/components/dialog", component: DialogPage },
      { title: "Dropdown menu", path: "/components/dropdown-menu", component: DropdownMenuPage },
      { title: "Tooltip", path: "/components/tooltip", component: TooltipPage },
    ],
  },
  {
    title: "Navigation",
    items: [
      { title: "Breadcrumb", path: "/components/breadcrumb", component: BreadcrumbPage },
      { title: "Pagination", path: "/components/pagination", component: PaginationPage },
      { title: "Tabs", path: "/components/tabs", component: TabsPage },
    ],
  },
  {
    title: "Layout",
    items: [
      { title: "Aspect ratio", path: "/components/aspect-ratio", component: AspectRatioPage },
      { title: "Separator", path: "/components/separator", component: SeparatorPage },
    ],
  },
];

export const routes: NavItem[] = navigation.flatMap((group) => group.items);

export function findRoute(path: string): NavItem | undefined {
  return routes.find((route) => route.path === path);
}
