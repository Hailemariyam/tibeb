// Shared by Example and BlockPreview. The registry itself is written by plugins/registry.ts.

/** The shadcn registry item for a docs example, such as "accordion/faq". */
export function registryItemUrl(name: string): string {
  return new URL(`r/${name.replace(/\//g, "-")}.json`, document.baseURI).href;
}

/** The command that installs a docs example, its packages and its stylesheets with shadcn. */
export function installCommand(name: string): string {
  return `npx shadcn@latest add ${registryItemUrl(name)}`;
}

/** Examples that use unpublished packages are left out of the registry. */
export function isInstallable(source: string): boolean {
  return !source.includes("@tibeb-ui/template-admin");
}
