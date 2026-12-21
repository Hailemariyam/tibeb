import { lazy, type ComponentType } from "react";

type ComponentLoaders = Record<string, () => Promise<{ default: ComponentType }>>;
type SourceLoaders = Record<string, () => Promise<string>>;

export interface ExampleRegistry {
  has(name: string): boolean;
  /** The lazily loaded examples by name. Render them inside a Suspense boundary. */
  components: ReadonlyMap<string, ComponentType>;
  /** The example's source. Returns the same promise for a name every time, as `use()` needs. */
  source(name: string): Promise<string>;
}

/** `../examples/blocks/hero.tsx` → `blocks/hero`, the names `<Example name>` uses. */
function exampleKey(path: string): string {
  return path.replace(/^.*\/examples\//, "").replace(/\.tsx$/, "");
}

/**
 * Examples and their source, from two `import.meta.glob` calls over the same files (the second
 * with `query: "?raw"`). Galleries that render examples in their own frame use this; the code
 * they show is the code that produced the preview.
 */
export function exampleRegistry(
  componentLoaders: ComponentLoaders,
  sourceLoaders: SourceLoaders,
): ExampleRegistry {
  const components = new Map(
    Object.entries(componentLoaders).map(([path, load]) => [exampleKey(path), lazy(load)]),
  );
  const loaders = new Map(
    Object.entries(sourceLoaders).map(([path, load]) => [exampleKey(path), load]),
  );
  const requests = new Map<string, Promise<string>>();

  return {
    has: (name) => components.has(name),
    components,
    source(name) {
      let request = requests.get(name);
      if (!request) {
        request =
          loaders
            .get(name)?.()
            .then((code) => code.trim()) ?? Promise.resolve("");
        requests.set(name, request);
      }
      return request;
    },
  };
}
