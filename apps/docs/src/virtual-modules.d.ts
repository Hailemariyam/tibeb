declare module "virtual:page-meta" {
  /** Each sidebar page's title, group and description, keyed by path (see plugins/page-meta.ts). */
  const pages: Record<string, { title: string; group: string; description: string }>;
  export default pages;
}
