import type { PropDoc } from "./props-table.js";

/** Props every chart shares, listed on each chart page. */
export const chartFrameRows: PropDoc[] = [
  {
    name: "title",
    type: "string",
    description: "What the chart shows. Names the figure, the chart and the table view.",
  },
  { name: "description", type: "ReactNode", description: "One line on what stands out." },
  {
    name: "titleAs",
    type: '"h2" | "h3" | "h4" | "p"',
    default: '"h3"',
    description: "Fits the title into the page's heading outline.",
  },
  {
    name: "height",
    type: "number",
    default: "280",
    description: "Height of the plot in pixels, axis labels included.",
  },
  { name: "legend", type: "boolean", description: "Defaults to on for two or more series." },
  {
    name: "defaultView",
    type: '"chart" | "table"',
    default: '"chart"',
    description: "Start in the table view.",
  },
  {
    name: "actions",
    type: "ReactNode",
    description:
      "Header content beside the Table view button, such as a period or layout switch. A long title wraps beside it.",
  },
  {
    name: "footer",
    type: "ReactNode",
    description:
      "A line or two under the chart in both views: the takeaway, or the source and period of the data.",
  },
  {
    name: "labels / locale",
    type: "ChartLabels · string",
    description: "Visible strings, and the locale for numbers.",
  },
];

/** Props of the line, area, bar and composed charts. */
export const cartesianRows: PropDoc[] = [
  { name: "data", type: "T[]", description: "One object per category or date." },
  { name: "index", type: "keyof T", description: "The field plotted along the category axis." },
  {
    name: "config",
    type: "ChartConfig",
    description:
      "The series: { [field]: { label, color?, type?, dashed? } }. Order sets colors and legend order. dashed draws a line series as a comparison, such as the previous period.",
  },
  {
    name: "indexLabel",
    type: "string",
    description: "Header of the category column in the table view.",
  },
  {
    name: "valueFormatter / indexFormatter",
    type: "(value) => string",
    description: "Format values and categories in the tooltip, labels and table.",
  },
  {
    name: "referenceLines",
    type: '{ value, label, labelPosition?: "start" | "end" }[]',
    description:
      "Dashed lines for targets and limits, labelled at the end the data leaves clear; listed under the table view too.",
  },
  {
    name: "valueDomain",
    type: "[min, max]",
    default: '[0, "auto"]',
    description: "The value axis range. Bars always start at zero.",
  },
  {
    name: "animate",
    type: "boolean",
    default: "true",
    description: "Always off when the user prefers reduced motion.",
  },
];
