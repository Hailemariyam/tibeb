import { lazy, type ComponentType } from "react";

/** Loads a page on first visit, so each page and its examples become a separate chunk. */
function page<Name extends string>(
  load: () => Promise<Record<Name, ComponentType>>,
  name: Name,
): ComponentType {
  return lazy<ComponentType>(async () => ({ default: (await load())[name] }));
}

const AreaChartPage = page(() => import("./pages/area-chart.js"), "AreaChartPage");
const BarChartPage = page(() => import("./pages/bar-chart.js"), "BarChartPage");
const ChartsPage = page(() => import("./pages/charts.js"), "ChartsPage");
const ComponentsIndexPage = page(
  () => import("./pages/components-index.js"),
  "ComponentsIndexPage",
);
const ComposedChartPage = page(() => import("./pages/composed-chart.js"), "ComposedChartPage");
const CascadingSelectPage = page(
  () => import("./pages/cascading-select.js"),
  "CascadingSelectPage",
);
const ColorPickerPage = page(() => import("./pages/color-picker.js"), "ColorPickerPage");
const ImageGalleryPage = page(() => import("./pages/image-gallery.js"), "ImageGalleryPage");
const NavigationMenuPage = page(() => import("./pages/navigation-menu.js"), "NavigationMenuPage");
const RatingPage = page(() => import("./pages/rating.js"), "RatingPage");
const RichTextEditorPage = page(() => import("./pages/rich-text-editor.js"), "RichTextEditorPage");
const TreeViewPage = page(() => import("./pages/tree-view.js"), "TreeViewPage");
const VirtualizedListPage = page(
  () => import("./pages/virtualized-list.js"),
  "VirtualizedListPage",
);
const ContextMenuPage = page(() => import("./pages/context-menu.js"), "ContextMenuPage");
const AdminTemplatePage = page(() => import("./pages/templates-admin.js"), "AdminTemplatePage");
const AuthPagesPage = page(() => import("./pages/auth-pages.js"), "AuthPagesPage");
const ErrorPagesPage = page(() => import("./pages/error-pages.js"), "ErrorPagesPage");
const PageLayoutsPage = page(() => import("./pages/page-layouts.js"), "PageLayoutsPage");
const AboutDocsPage = page(() => import("./pages/website-pages.js"), "AboutDocsPage");
const BlogDocsPage = page(() => import("./pages/website-pages.js"), "BlogDocsPage");
const CareersDocsPage = page(() => import("./pages/website-pages.js"), "CareersDocsPage");
const CompanyBlocksPage = page(() => import("./pages/blocks-company.js"), "CompanyBlocksPage");
const ContactDocsPage = page(() => import("./pages/website-pages.js"), "ContactDocsPage");
const CrudDocsPage = page(() => import("./pages/app-pages.js"), "CrudDocsPage");
const DetailDocsPage = page(() => import("./pages/app-pages.js"), "DetailDocsPage");
const AnalyticsDocsPage = page(() => import("./pages/app-pages.js"), "AnalyticsDocsPage");
const SettingsDocsPage = page(() => import("./pages/settings-pages.js"), "SettingsDocsPage");
const ProfileDocsPage = page(() => import("./pages/profile-pages.js"), "ProfileDocsPage");
const EmptyStatePage = page(() => import("./pages/empty-state.js"), "EmptyStatePage");
const LegalDocsPage = page(() => import("./pages/website-pages.js"), "LegalDocsPage");
const LandingPagePage = page(() => import("./pages/landing-page.js"), "LandingPagePage");
const LinkPage = page(() => import("./pages/link.js"), "LinkPage");
const MarketingBlocksPage = page(
  () => import("./pages/blocks-marketing.js"),
  "MarketingBlocksPage",
);
const PricingBlocksPage = page(() => import("./pages/blocks-pricing.js"), "PricingBlocksPage");
const PasswordInputPage = page(() => import("./pages/password-input.js"), "PasswordInputPage");
const DashboardOverviewPage = page(() => import("./pages/dashboard.js"), "DashboardOverviewPage");
const DashboardLayoutsPage = page(
  () => import("./pages/dashboard-layouts.js"),
  "DashboardLayoutsPage",
);
const DashboardNavigationPage = page(
  () => import("./pages/dashboard-navigation.js"),
  "DashboardNavigationPage",
);
const DashboardHeaderPage = page(
  () => import("./pages/dashboard-header.js"),
  "DashboardHeaderPage",
);
const DashboardWidgetsPage = page(
  () => import("./pages/dashboard-widgets.js"),
  "DashboardWidgetsPage",
);
const DataTablePage = page(() => import("./pages/data-table.js"), "DataTablePage");
const DirectionPage = page(() => import("./pages/direction.js"), "DirectionPage");
const DonutChartPage = page(() => import("./pages/donut-chart.js"), "DonutChartPage");
const KanbanBoardPage = page(() => import("./pages/kanban-board.js"), "KanbanBoardPage");
const KbdPage = page(() => import("./pages/kbd.js"), "KbdPage");
const LineChartPage = page(() => import("./pages/line-chart.js"), "LineChartPage");
const StatCardPage = page(() => import("./pages/stat-card.js"), "StatCardPage");
const TimePickerPage = page(() => import("./pages/time-picker.js"), "TimePickerPage");
const TimelinePage = page(() => import("./pages/timeline.js"), "TimelinePage");
const AccordionPage = page(() => import("./pages/accordion.js"), "AccordionPage");
const AiChatPage = page(() => import("./pages/ai-chat.js"), "AiChatPage");
const AiMessagePage = page(() => import("./pages/ai-message.js"), "AiMessagePage");
const AiPromptInputPage = page(() => import("./pages/ai-prompt-input.js"), "AiPromptInputPage");
const AiReasoningPage = page(() => import("./pages/ai-reasoning.js"), "AiReasoningPage");
const AlertPage = page(() => import("./pages/alert.js"), "AlertPage");
const AspectRatioPage = page(() => import("./pages/aspect-ratio.js"), "AspectRatioPage");
const AvatarPage = page(() => import("./pages/avatar.js"), "AvatarPage");
const BadgePage = page(() => import("./pages/badge.js"), "BadgePage");
const BreadcrumbPage = page(() => import("./pages/breadcrumb.js"), "BreadcrumbPage");
const ButtonPage = page(() => import("./pages/button.js"), "ButtonPage");
const ButtonGroupPage = page(() => import("./pages/button-group.js"), "ButtonGroupPage");
const CalendarPage = page(() => import("./pages/calendar.js"), "CalendarPage");
const CardPage = page(() => import("./pages/card.js"), "CardPage");
const CarouselPage = page(() => import("./pages/carousel.js"), "CarouselPage");
const CheckboxPage = page(() => import("./pages/checkbox.js"), "CheckboxPage");
const CodeBlockPage = page(() => import("./pages/code-block.js"), "CodeBlockPage");
const CollapsiblePage = page(() => import("./pages/collapsible.js"), "CollapsiblePage");
const ColorsPage = page(() => import("./pages/colors.js"), "ColorsPage");
const CommandPage = page(() => import("./pages/command.js"), "CommandPage");
const ComboboxPage = page(() => import("./pages/combobox.js"), "ComboboxPage");
const ConfirmDialogPage = page(() => import("./pages/confirm-dialog.js"), "ConfirmDialogPage");
const DatePickerPage = page(() => import("./pages/date-picker.js"), "DatePickerPage");
const DialogPage = page(() => import("./pages/dialog.js"), "DialogPage");
const DrawerPage = page(() => import("./pages/drawer.js"), "DrawerPage");
const DropdownMenuPage = page(() => import("./pages/dropdown-menu.js"), "DropdownMenuPage");
const FileUploaderPage = page(() => import("./pages/file-uploader.js"), "FileUploaderPage");
const FormPage = page(() => import("./pages/form.js"), "FormPage");
const HeadingTextPage = page(() => import("./pages/heading-text.js"), "HeadingTextPage");
const HoverCardPage = page(() => import("./pages/hover-card.js"), "HoverCardPage");
const IconButtonPage = page(() => import("./pages/icon-button.js"), "IconButtonPage");
const InputGroupPage = page(() => import("./pages/input-group.js"), "InputGroupPage");
const InstallationPage = page(() => import("./pages/installation.js"), "InstallationPage");
const IntroductionPage = page(() => import("./pages/introduction.js"), "IntroductionPage");
const ItemPage = page(() => import("./pages/item.js"), "ItemPage");
export const HomePage = page(() => import("./pages/home.js"), "HomePage");
const LayoutPage = page(() => import("./pages/layout.js"), "LayoutPage");
const MenubarPage = page(() => import("./pages/menubar.js"), "MenubarPage");
const MultiStepFormPage = page(() => import("./pages/multi-step-form.js"), "MultiStepFormPage");
const MultiSelectPage = page(() => import("./pages/multi-select.js"), "MultiSelectPage");
const NativeSelectPage = page(() => import("./pages/native-select.js"), "NativeSelectPage");
const OTPInputPage = page(() => import("./pages/otp-input.js"), "OTPInputPage");
const PaginationPage = page(() => import("./pages/pagination.js"), "PaginationPage");
const PopoverPage = page(() => import("./pages/popover.js"), "PopoverPage");
const ProgressPage = page(() => import("./pages/progress.js"), "ProgressPage");
const RadioGroupPage = page(() => import("./pages/radio-group.js"), "RadioGroupPage");
const ResizablePage = page(() => import("./pages/resizable.js"), "ResizablePage");
const ScrollAreaPage = page(() => import("./pages/scroll-area.js"), "ScrollAreaPage");
const SegmentedControlPage = page(
  () => import("./pages/segmented-control.js"),
  "SegmentedControlPage",
);
const SelectPage = page(() => import("./pages/select.js"), "SelectPage");
const SeparatorPage = page(() => import("./pages/separator.js"), "SeparatorPage");
const ShapePage = page(() => import("./pages/shape.js"), "ShapePage");
const SidebarPage = page(() => import("./pages/sidebar.js"), "SidebarPage");
const SkeletonPage = page(() => import("./pages/skeleton.js"), "SkeletonPage");
const SliderPage = page(() => import("./pages/slider.js"), "SliderPage");
const SoundPage = page(() => import("./pages/sound.js"), "SoundPage");
const SpinnerPage = page(() => import("./pages/spinner.js"), "SpinnerPage");
const StepperPage = page(() => import("./pages/stepper.js"), "StepperPage");
const SwitchPage = page(() => import("./pages/switch.js"), "SwitchPage");
const TablePage = page(() => import("./pages/table.js"), "TablePage");
const TabsPage = page(() => import("./pages/tabs.js"), "TabsPage");
const TextFieldPage = page(() => import("./pages/text-field.js"), "TextFieldPage");
const ThemeBuilderPage = page(() => import("./pages/theme-builder.js"), "ThemeBuilderPage");
const ThemingPage = page(() => import("./pages/theming.js"), "ThemingPage");
const ToastPage = page(() => import("./pages/toast.js"), "ToastPage");
const TogglePage = page(() => import("./pages/toggle.js"), "TogglePage");
const ToggleGroupPage = page(() => import("./pages/toggle-group.js"), "ToggleGroupPage");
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
      { title: "Introduction", path: "/introduction", component: IntroductionPage },
      { title: "Installation", path: "/getting-started/installation", component: InstallationPage },
      { title: "All components", path: "/components", component: ComponentsIndexPage },
      { title: "Theming", path: "/getting-started/theming", component: ThemingPage },
      {
        title: "Theme builder",
        path: "/getting-started/theme-builder",
        component: ThemeBuilderPage,
      },
    ],
  },
  {
    title: "Foundations",
    items: [
      { title: "Colors", path: "/foundations/colors", component: ColorsPage },
      { title: "Typography", path: "/foundations/typography", component: TypographyPage },
      { title: "Shape & elevation", path: "/foundations/shape", component: ShapePage },
      { title: "Density & layout", path: "/foundations/layout", component: LayoutPage },
      { title: "Direction & RTL", path: "/foundations/direction", component: DirectionPage },
      { title: "Sound", path: "/foundations/sound", component: SoundPage },
    ],
  },
  {
    title: "Dashboard",
    items: [
      { title: "Overview", path: "/dashboard", component: DashboardOverviewPage },
      { title: "Layouts", path: "/dashboard/layouts", component: DashboardLayoutsPage },
      { title: "Navigation", path: "/dashboard/navigation", component: DashboardNavigationPage },
      { title: "Header tools", path: "/dashboard/header", component: DashboardHeaderPage },
      { title: "Widgets", path: "/dashboard/widgets", component: DashboardWidgetsPage },
    ],
  },
  {
    title: "Templates",
    items: [{ title: "Admin", path: "/templates/admin", component: AdminTemplatePage }],
  },
  {
    title: "Pages",
    items: [
      { title: "Page layouts", path: "/pages/layouts", component: PageLayoutsPage },
      { title: "Authentication", path: "/pages/authentication", component: AuthPagesPage },
      { title: "Error pages", path: "/pages/errors", component: ErrorPagesPage },
      { title: "CRUD page", path: "/pages/crud", component: CrudDocsPage },
      { title: "Detail page", path: "/pages/detail", component: DetailDocsPage },
      { title: "Analytics page", path: "/pages/analytics", component: AnalyticsDocsPage },
      { title: "Settings pages", path: "/pages/settings", component: SettingsDocsPage },
      { title: "Profile page", path: "/pages/profile", component: ProfileDocsPage },
      { title: "Landing page", path: "/pages/landing", component: LandingPagePage },
      { title: "About", path: "/pages/about", component: AboutDocsPage },
      { title: "Blog & article", path: "/pages/blog", component: BlogDocsPage },
      { title: "Careers", path: "/pages/careers", component: CareersDocsPage },
      { title: "Contact", path: "/pages/contact", component: ContactDocsPage },
      { title: "Legal", path: "/pages/legal", component: LegalDocsPage },
    ],
  },
  {
    title: "Blocks",
    items: [
      { title: "Marketing", path: "/blocks/marketing", component: MarketingBlocksPage },
      { title: "Pricing", path: "/blocks/pricing", component: PricingBlocksPage },
      { title: "Company & portfolio", path: "/blocks/company", component: CompanyBlocksPage },
    ],
  },
  {
    title: "Actions",
    items: [
      { title: "Button", path: "/components/button", component: ButtonPage },
      { title: "Button group", path: "/components/button-group", component: ButtonGroupPage },
      { title: "Icon button", path: "/components/icon-button", component: IconButtonPage },
      { title: "Toggle", path: "/components/toggle", component: TogglePage },
      { title: "Toggle group", path: "/components/toggle-group", component: ToggleGroupPage },
    ],
  },
  {
    title: "Forms",
    items: [
      { title: "Form & Field", path: "/components/form", component: FormPage },
      {
        title: "Multi-step form",
        path: "/components/multi-step-form",
        component: MultiStepFormPage,
      },
      { title: "Calendar", path: "/components/calendar", component: CalendarPage },
      {
        title: "Cascading select",
        path: "/components/cascading-select",
        component: CascadingSelectPage,
      },
      { title: "Checkbox", path: "/components/checkbox", component: CheckboxPage },
      { title: "Color picker", path: "/components/color-picker", component: ColorPickerPage },
      { title: "Combobox", path: "/components/combobox", component: ComboboxPage },
      { title: "Date picker", path: "/components/date-picker", component: DatePickerPage },
      { title: "File uploader", path: "/components/file-uploader", component: FileUploaderPage },
      { title: "Input & Textarea", path: "/components/input", component: TextFieldPage },
      { title: "Input group", path: "/components/input-group", component: InputGroupPage },
      { title: "Multi-select", path: "/components/multi-select", component: MultiSelectPage },
      { title: "Native select", path: "/components/native-select", component: NativeSelectPage },
      { title: "OTP input", path: "/components/otp-input", component: OTPInputPage },
      { title: "Password input", path: "/components/password-input", component: PasswordInputPage },
      { title: "Radio group", path: "/components/radio-group", component: RadioGroupPage },
      { title: "Rating", path: "/components/rating", component: RatingPage },
      {
        title: "Rich text editor",
        path: "/components/rich-text-editor",
        component: RichTextEditorPage,
      },
      {
        title: "Segmented control",
        path: "/components/segmented-control",
        component: SegmentedControlPage,
      },
      { title: "Select", path: "/components/select", component: SelectPage },
      { title: "Slider", path: "/components/slider", component: SliderPage },
      { title: "Switch", path: "/components/switch", component: SwitchPage },
      { title: "Time picker", path: "/components/time-picker", component: TimePickerPage },
    ],
  },
  {
    title: "Data display",
    items: [
      { title: "Avatar", path: "/components/avatar", component: AvatarPage },
      { title: "Badge", path: "/components/badge", component: BadgePage },
      { title: "Card", path: "/components/card", component: CardPage },
      { title: "Carousel", path: "/components/carousel", component: CarouselPage },
      { title: "Code block", path: "/components/code-block", component: CodeBlockPage },
      { title: "Data table", path: "/components/data-table", component: DataTablePage },
      {
        title: "Heading, Text & Prose",
        path: "/components/heading-text",
        component: HeadingTextPage,
      },
      { title: "Image gallery", path: "/components/image-gallery", component: ImageGalleryPage },
      { title: "Item", path: "/components/item", component: ItemPage },
      { title: "Kanban board", path: "/components/kanban-board", component: KanbanBoardPage },
      { title: "Kbd", path: "/components/kbd", component: KbdPage },
      { title: "Stat card", path: "/components/stat-card", component: StatCardPage },
      { title: "Table", path: "/components/table", component: TablePage },
      { title: "Timeline", path: "/components/timeline", component: TimelinePage },
      { title: "Tree view", path: "/components/tree-view", component: TreeViewPage },
      {
        title: "Virtualized list",
        path: "/components/virtualized-list",
        component: VirtualizedListPage,
      },
    ],
  },
  {
    title: "Charts",
    items: [
      { title: "Overview", path: "/charts", component: ChartsPage },
      { title: "Area chart", path: "/charts/area", component: AreaChartPage },
      { title: "Bar chart", path: "/charts/bar", component: BarChartPage },
      { title: "Composed chart", path: "/charts/composed", component: ComposedChartPage },
      { title: "Donut & pie", path: "/charts/donut", component: DonutChartPage },
      { title: "Line chart", path: "/charts/line", component: LineChartPage },
    ],
  },
  {
    title: "AI",
    items: [
      { title: "Chat", path: "/ai/chat", component: AiChatPage },
      { title: "Message & response", path: "/ai/message", component: AiMessagePage },
      { title: "Prompt input", path: "/ai/prompt-input", component: AiPromptInputPage },
      { title: "Reasoning, tools & sources", path: "/ai/reasoning", component: AiReasoningPage },
    ],
  },
  {
    title: "Feedback",
    items: [
      { title: "Alert", path: "/components/alert", component: AlertPage },
      { title: "Empty state", path: "/components/empty-state", component: EmptyStatePage },
      { title: "Progress", path: "/components/progress", component: ProgressPage },
      { title: "Skeleton", path: "/components/skeleton", component: SkeletonPage },
      { title: "Spinner", path: "/components/spinner", component: SpinnerPage },
      { title: "Toast", path: "/components/toast", component: ToastPage },
    ],
  },
  {
    title: "Overlays",
    items: [
      { title: "Command palette", path: "/components/command", component: CommandPage },
      { title: "Confirm dialog", path: "/components/confirm-dialog", component: ConfirmDialogPage },
      { title: "Context menu", path: "/components/context-menu", component: ContextMenuPage },
      { title: "Dialog", path: "/components/dialog", component: DialogPage },
      { title: "Drawer", path: "/components/drawer", component: DrawerPage },
      { title: "Dropdown menu", path: "/components/dropdown-menu", component: DropdownMenuPage },
      { title: "Hover card", path: "/components/hover-card", component: HoverCardPage },
      { title: "Popover", path: "/components/popover", component: PopoverPage },
      { title: "Tooltip", path: "/components/tooltip", component: TooltipPage },
    ],
  },
  {
    title: "Navigation",
    items: [
      { title: "Breadcrumb", path: "/components/breadcrumb", component: BreadcrumbPage },
      { title: "Link", path: "/components/link", component: LinkPage },
      { title: "Menubar", path: "/components/menubar", component: MenubarPage },
      {
        title: "Navigation menu",
        path: "/components/navigation-menu",
        component: NavigationMenuPage,
      },
      { title: "Pagination", path: "/components/pagination", component: PaginationPage },
      { title: "Sidebar", path: "/components/sidebar", component: SidebarPage },
      { title: "Stepper", path: "/components/stepper", component: StepperPage },
      { title: "Tabs", path: "/components/tabs", component: TabsPage },
    ],
  },
  {
    title: "Layout",
    items: [
      { title: "Accordion", path: "/components/accordion", component: AccordionPage },
      { title: "Aspect ratio", path: "/components/aspect-ratio", component: AspectRatioPage },
      { title: "Collapsible", path: "/components/collapsible", component: CollapsiblePage },
      { title: "Resizable", path: "/components/resizable", component: ResizablePage },
      { title: "Scroll area", path: "/components/scroll-area", component: ScrollAreaPage },
      { title: "Separator", path: "/components/separator", component: SeparatorPage },
    ],
  },
];

export const routes: NavItem[] = navigation.flatMap((group) => group.items);

export function findRoute(path: string): NavItem | undefined {
  return routes.find((route) => route.path === path);
}

/** The pages before and after `path` in sidebar order, for previous/next links. */
export function adjacentPages(path: string): { previous?: NavItem; next?: NavItem } {
  const index = routes.findIndex((route) => route.path === path);
  if (index === -1) return {};
  const previous = routes[index - 1];
  const next = routes[index + 1];
  return { ...(previous ? { previous } : {}), ...(next ? { next } : {}) };
}
