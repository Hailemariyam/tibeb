import { DashboardPage, useDashboard } from "@tibeb-ui/dashboard";
import { Alert, AlertActions, AlertDescription, AlertTitle, toast } from "@tibeb-ui/feedback";
import { Form, FormErrorSummary, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  useConfirm,
} from "@tibeb-ui/overlays";
import { DataTable, createColumnHelper } from "@tibeb-ui/tables";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  SegmentedControl,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import {
  Archive,
  ArchiveRestore,
  Copy,
  LayoutGrid,
  MoreHorizontal,
  PackagePlus,
  Pencil,
  Search,
  SearchX,
  Table2,
  Trash2,
} from "lucide-react";
import { createContext, use, useId, useRef, useState, type ReactNode } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";
import { ProductStatusBadge, StockBadge, stockLevel } from "../components/status.js";
import { ProductSwatch } from "../components/swatch.js";
import { isoDay } from "../data/metrics.js";
import type { Collection, Product } from "../data/types.js";
import { count, money } from "../lib/format.js";
import { useSearchParam } from "../router.js";
import { useAdminStore } from "../state/store.js";

const collections: readonly Collection[] = ["Coffee", "Textiles", "Jewelry", "Leather", "Home"];
const statuses = ["active", "draft", "archived"] as const;
const eyebrow = "text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase";

type StockFilter = "all" | "attention" | "out" | "healthy";
type SortKey = "best" | "price-desc" | "price-asc" | "stock" | "name";

const sorts: Record<SortKey, { label: string; compare: (a: Product, b: Product) => number }> = {
  best: { label: "Best selling", compare: (a, b) => b.soldLast30Days - a.soldLast30Days },
  "price-desc": { label: "Price, high to low", compare: (a, b) => b.price - a.price },
  "price-asc": { label: "Price, low to high", compare: (a, b) => a.price - b.price },
  stock: { label: "Stock, lowest first", compare: (a, b) => a.stock - b.stock },
  name: { label: "Name, A to Z", compare: (a, b) => a.name.localeCompare(b.name) },
};

const stockFilters: Record<StockFilter, string> = {
  all: "All stock levels",
  attention: "Needs restocking",
  out: "Out of stock",
  healthy: "Healthy stock",
};

function matchesStock(product: Product, filter: StockFilter): boolean {
  const level = stockLevel(product);
  if (filter === "attention") return level !== "healthy";
  if (filter === "out") return level === "out";
  if (filter === "healthy") return level === "healthy";
  return true;
}

/** "AA-TEX-127": the next free number for a collection. */
function nextSku(products: readonly Product[], collection: Collection): string {
  const highest = products.reduce((max, product) => {
    const number = Number(product.sku.split("-").at(-1));
    return Number.isFinite(number) ? Math.max(max, number) : max;
  }, 100);
  return `AA-${collection.slice(0, 3).toUpperCase()}-${String(highest + 1)}`;
}

function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** "★★★★☆" for people who see it, "Rated 4.6 out of 5" for screen readers. */
function Rating({ value }: { value: number }) {
  if (value === 0) return <span className="text-xs text-muted-foreground">No reviews yet</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <span aria-hidden="true" className="tracking-tight text-primary">
        {"★".repeat(Math.round(value))}
        <span className="text-muted-foreground/40">{"★".repeat(5 - Math.round(value))}</span>
      </span>
      <span aria-hidden="true" className="font-medium tabular-nums">
        {value.toFixed(1)}
      </span>
      <span className="sr-only">Rated {value.toFixed(1)} out of 5</span>
    </span>
  );
}

interface ProductActions {
  edit: (product: Product, opener: HTMLElement | null) => void;
  duplicate: (product: Product) => void;
  toggleArchive: (product: Product) => void;
  remove: (products: Product[], done?: () => void) => void;
}

const ActionsContext = createContext<ProductActions | null>(null);

function useActions(): ProductActions {
  const actions = use(ActionsContext);
  if (!actions) throw new Error("Product cells must render inside the products page.");
  return actions;
}

function ProductMenu({ product, className }: { product: Product; className?: string }) {
  const actions = useActions();
  const trigger = useRef<HTMLButtonElement>(null);
  const archived = product.status === "archived";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton
          ref={trigger}
          size="sm"
          label={`Actions for ${product.name}`}
          {...(className ? { className } : {})}
        >
          <MoreHorizontal />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem onSelect={() => actions.edit(product, trigger.current)}>
          <Pencil aria-hidden="true" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => actions.duplicate(product)}>
          <Copy aria-hidden="true" />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => actions.toggleArchive(product)}>
          {archived ? <ArchiveRestore aria-hidden="true" /> : <Archive aria-hidden="true" />}
          {archived ? "Activate" : "Archive"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => actions.remove([product])}>
          <Trash2 aria-hidden="true" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ProductNameCell({ product }: { product: Product }) {
  const { edit } = useActions();
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ProductSwatch hue={product.hue} collection={product.collection} className="size-10" />
      <div className="grid min-w-0">
        <button
          type="button"
          onClick={(event) => edit(product, event.currentTarget)}
          className="truncate rounded-sm text-start font-medium underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {product.name}
        </button>
        <span className="font-mono text-xs text-muted-foreground">{product.sku}</span>
      </div>
    </div>
  );
}

const column = createColumnHelper<Product>();

const columns = [
  column.accessor("name", {
    header: "Product",
    enableHiding: false,
    cell: (info) => <ProductNameCell product={info.row.original} />,
  }),
  column.accessor("sku", { header: "SKU" }),
  column.accessor("collection", { header: "Collection" }),
  column.accessor("price", {
    header: "Price",
    enableGlobalFilter: false,
    cell: (info) => money(info.getValue()),
    meta: { align: "end", className: "tabular-nums" },
  }),
  column.accessor("stock", {
    header: "Stock",
    enableGlobalFilter: false,
    cell: (info) => <StockBadge product={info.row.original} />,
  }),
  column.accessor("soldLast30Days", {
    header: "Sold, 30 days",
    enableGlobalFilter: false,
    meta: { align: "end", className: "tabular-nums" },
  }),
  column.accessor("rating", {
    header: "Rating",
    enableGlobalFilter: false,
    cell: (info) => <Rating value={info.getValue()} />,
  }),
  column.accessor("status", {
    header: "Status",
    cell: (info) => <ProductStatusBadge status={info.getValue()} />,
  }),
  column.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableHiding: false,
    cell: (info) => <ProductMenu product={info.row.original} />,
    meta: { title: "Actions", align: "end", className: "w-12", export: false },
  }),
];

const whole = (message: string) =>
  z
    .string()
    .trim()
    .refine((value) => /^\d+$/.test(value), message)
    .transform(Number);

const productSchema = z.object({
  name: z.string().trim().min(3, "Enter a product name of at least 3 characters"),
  sku: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^AA-[A-Z]{3}-\d{3,4}$/, "Use the format AA-TEX-127"),
  collection: z.enum(["Coffee", "Textiles", "Jewelry", "Leather", "Home"], "Choose a collection"),
  price: z
    .string()
    .trim()
    .refine(
      (value) => /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0,
      "Enter a price above zero, in birr",
    )
    .transform(Number),
  stock: whole("Enter the units in stock as a whole number"),
  reorderPoint: whole("Enter a whole number of units"),
  status: z.enum(statuses),
  hue: z.number().min(0).max(360),
});

function HuePreview({
  control,
}: {
  control: ReturnType<typeof useZodForm<typeof productSchema>>["control"];
}) {
  const [hue, collection, name] = useWatch({ control, name: ["hue", "collection", "name"] });
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-muted/40 p-3">
      <ProductSwatch hue={hue} collection={collection} className="h-20 w-28 rounded-lg" />
      <div className="grid min-w-0 gap-0.5">
        <span className={eyebrow}>{collection}</span>
        <span className="truncate font-heading font-semibold">{name || "New product"}</span>
        <span className="text-xs text-muted-foreground">Preview of the catalog swatch</span>
      </div>
    </div>
  );
}

function ProductForm({
  product,
  products,
  onSaved,
}: {
  product: Product | undefined;
  products: readonly Product[];
  onSaved: (product: Product) => void;
}) {
  const id = useId();
  const form = useZodForm(productSchema, {
    defaultValues: product
      ? {
          name: product.name,
          sku: product.sku,
          collection: product.collection,
          price: String(product.price),
          stock: String(product.stock),
          reorderPoint: String(product.reorderPoint),
          status: product.status,
          hue: product.hue,
        }
      : {
          name: "",
          sku: nextSku(products, "Textiles"),
          collection: "Textiles",
          price: "",
          stock: "0",
          reorderPoint: "12",
          status: "draft",
          hue: 32,
        },
  });

  return (
    <Form
      form={form}
      aria-label={product ? `Edit ${product.name}` : "New product"}
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(values) => {
        const clash = products.find(
          (other) => other.sku === values.sku && other.id !== product?.id,
        );
        if (clash) {
          form.setError("sku", { message: `${clash.name} already uses this SKU` });
          form.setFocus("sku");
          return;
        }
        const base =
          product ??
          ({
            id: `prd-${slug(values.name)}-${String(products.length + 1)}`,
            soldLast30Days: 0,
            rating: 0,
          } as Pick<Product, "id" | "soldLast30Days" | "rating">);
        onSaved({ ...base, ...values });
      }}
    >
      <DrawerBody className="grid content-start gap-5">
        <FormErrorSummary />
        <HuePreview control={form.control} />
        <FormField
          control={form.control}
          name="name"
          label="Name"
          required
          render={({ field }) => <Input {...field} />}
        />
        <div className="grid gap-5 @sm:grid-cols-2">
          <FormField
            control={form.control}
            name="sku"
            label="SKU"
            required
            description="Like AA-TEX-127."
            render={({ field }) => <Input className="font-mono uppercase" {...field} />}
          />
          <FormField
            control={form.control}
            name="collection"
            label="Collection"
            required
            render={({ field: { value, onChange, onBlur, ref, name, disabled } }) => (
              <Select value={value} onValueChange={onChange} name={name} disabled={disabled}>
                <SelectTrigger ref={ref} onBlur={onBlur}>
                  <SelectValue placeholder="Choose a collection" />
                </SelectTrigger>
                <SelectContent>
                  {collections.map((collection) => (
                    <SelectItem key={collection} value={collection}>
                      {collection}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="grid gap-5 @sm:grid-cols-3">
          <FormField
            control={form.control}
            name="price"
            label="Price (ETB)"
            required
            render={({ field }) => <Input inputMode="decimal" {...field} />}
          />
          <FormField
            control={form.control}
            name="stock"
            label="In stock"
            required
            render={({ field }) => <Input inputMode="numeric" {...field} />}
          />
          <FormField
            control={form.control}
            name="reorderPoint"
            label="Reorder at"
            required
            render={({ field }) => <Input inputMode="numeric" {...field} />}
          />
        </div>
        <FormField
          control={form.control}
          name="status"
          label="Status"
          render={({ field: { value, onChange, ref, name, disabled } }) => (
            <RadioGroup
              ref={ref}
              name={name}
              value={value}
              onValueChange={onChange}
              disabled={disabled}
              className="grid gap-2"
            >
              {(
                [
                  ["active", "Active", "Shown in the store and boutiques."],
                  ["draft", "Draft", "Only the team can see it."],
                  ["archived", "Archived", "Hidden and no longer sold."],
                ] as const
              ).map(([option, label, hint]) => (
                <div
                  key={option}
                  className="flex items-start gap-3 rounded-lg border p-3 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-soft"
                >
                  <RadioGroupItem
                    id={`${id}-${option}`}
                    value={option}
                    aria-describedby={`${id}-${option}-hint`}
                    className="mt-0.5"
                  />
                  <div className="grid gap-0.5">
                    <Label htmlFor={`${id}-${option}`}>{label}</Label>
                    <span id={`${id}-${option}-hint`} className="text-xs text-muted-foreground">
                      {hint}
                    </span>
                  </div>
                </div>
              ))}
            </RadioGroup>
          )}
        />
        <FormField
          control={form.control}
          name="hue"
          label="Swatch color"
          description="Stands in for the product photo until one is uploaded."
          render={({ field: { value, onChange, name, disabled } }) => (
            <Slider
              name={name}
              min={0}
              max={360}
              step={1}
              value={[value]}
              onValueChange={(next) => onChange(next[0] ?? 0)}
              disabled={disabled}
              className="py-2"
            />
          )}
        />
      </DrawerBody>
      <DrawerFooter>
        <DrawerClose asChild>
          <Button variant="outline">Cancel</Button>
        </DrawerClose>
        <FormSubmit loadingText="Saving…">{product ? "Save changes" : "Add product"}</FormSubmit>
      </DrawerFooter>
    </Form>
  );
}

/** Pills with native radios: arrow keys move between them, and each reads its count. */
function ChipGroup<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<{ value: T; label: string; count: number }>;
}) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <label
            key={option.value}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border px-3 text-sm font-medium transition-colors",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
              checked
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-surface text-muted-foreground hover:border-primary/50 hover:text-foreground",
            )}
          >
            <input
              type="radio"
              name={name}
              checked={checked}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
            <span
              className={cn(
                "rounded-full px-1.5 text-xs tabular-nums",
                checked ? "bg-primary-foreground/20" : "bg-muted",
              )}
            >
              {count(option.count)}
            </span>
          </label>
        );
      })}
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: ReactNode; hint: ReactNode }) {
  return (
    <div className="grid gap-1 rounded-xl border bg-surface p-4 shadow-sm">
      <dt className={eyebrow}>{label}</dt>
      <dd className="font-heading text-2xl font-semibold tracking-tight tabular-nums">{value}</dd>
      <dd className="text-xs text-muted-foreground">{hint}</dd>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { edit } = useActions();
  return (
    <article className="group relative grid h-full overflow-hidden rounded-xl border bg-surface shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden">
        <ProductSwatch
          hue={product.hue}
          collection={product.collection}
          className="size-full rounded-none ring-0 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {product.status === "active" ? <span /> : <ProductStatusBadge status={product.status} />}
          <ProductMenu
            product={product}
            className="bg-surface/90 shadow-sm backdrop-blur-sm hover:bg-surface"
          />
        </div>
      </div>
      <div className="grid content-start gap-3 p-4">
        <div className="grid gap-1">
          <p className={eyebrow}>{product.collection}</p>
          <h3 className="font-heading text-base leading-snug font-semibold">
            <button
              type="button"
              onClick={(event) => edit(product, event.currentTarget)}
              className="rounded-sm text-start underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {product.name}
            </button>
          </h3>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-lg font-semibold tabular-nums">{money(product.price)}</span>
          <Rating value={product.rating} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <StockBadge product={product} />
          <span className="text-xs text-muted-foreground tabular-nums">
            {count(product.soldLast30Days)} sold in 30 days
          </span>
        </div>
      </div>
    </article>
  );
}

export function ProductsPage() {
  const store = useAdminStore();
  const confirm = useConfirm();
  const { navigate, focusMain } = useDashboard();
  const [creating] = useSearchParam("new");
  const [editId] = useSearchParam("edit");
  const opener = useRef<HTMLElement | null>(null);
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState<Collection | "all">("all");
  const [stock, setStock] = useState<StockFilter>("all");
  const [sort, setSort] = useState<SortKey>("best");
  const [view, setView] = useState<"grid" | "table">("grid");
  const listId = useId();

  const products = store.products;
  const editing = editId === null ? undefined : products.find((product) => product.id === editId);
  const editorOpen = creating !== null || editing !== undefined;

  const needing = products.filter(
    (product) => product.status === "active" && stockLevel(product) !== "healthy",
  );
  const active = products.filter((product) => product.status === "active");
  const units = active.reduce((sum, product) => sum + product.stock, 0);
  const stockValue = active.reduce((sum, product) => sum + product.stock * product.price, 0);
  const sold = products.reduce((sum, product) => sum + product.soldLast30Days, 0);

  const term = search.trim().toLowerCase();
  const bySearchAndStock = products.filter(
    (product) =>
      matchesStock(product, stock) &&
      (!term || `${product.name} ${product.sku}`.toLowerCase().includes(term)),
  );
  const shown = bySearchAndStock
    .filter((product) => collection === "all" || product.collection === collection)
    .sort(sorts[sort].compare);
  const filtering = term !== "" || collection !== "all" || stock !== "all";

  function resetFilters() {
    setSearch("");
    setCollection("all");
    setStock("all");
  }

  const actions: ProductActions = {
    edit: (product, element) => {
      opener.current = element;
      navigate(`/products?edit=${encodeURIComponent(product.id)}`);
    },
    duplicate: (product) => {
      const copy: Product = {
        ...product,
        id: `${product.id}-copy-${String(products.length + 1)}`,
        sku: nextSku(products, product.collection),
        name: `${product.name} (copy)`,
        status: "draft",
        soldLast30Days: 0,
        rating: 0,
      };
      store.saveProduct(copy);
      toast.success(`${copy.name} created as a draft`, { description: copy.sku });
      store.log({ action: "duplicated", target: product.name, href: "/products", tone: "info" });
    },
    toggleArchive: (product) => {
      const status = product.status === "archived" ? "active" : "archived";
      store.saveProduct({ ...product, status });
      toast.success(status === "archived" ? `${product.name} archived` : `${product.name} is live`);
      store.log({
        action: status === "archived" ? "archived" : "activated",
        target: product.name,
        href: "/products",
        tone: status === "archived" ? "warning" : "success",
      });
    },
    remove: (list, done) => {
      void (async () => {
        const one = list.length === 1 ? list[0] : undefined;
        const confirmed = await confirm({
          title: one ? `Delete ${one.name}?` : `Delete ${count(list.length)} products?`,
          description:
            "Past orders keep their line items, but the product leaves the catalog for good. Archive instead to keep it.",
          confirmLabel: one ? "Delete product" : `Delete ${count(list.length)} products`,
          tone: "destructive",
        });
        if (!confirmed) return;
        store.removeProducts(list.map((product) => product.id));
        done?.();
        toast.success(one ? `${one.name} deleted` : `${count(list.length)} products deleted`);
        store.log({
          action: "deleted",
          target: one ? one.name : `${count(list.length)} products`,
          href: "/products",
          tone: "destructive",
        });
      })();
    },
  };

  return (
    <DashboardPage
      title="Products"
      description="The catalog across coffee, textiles, jewelry, leather and home."
      actions={
        <Button
          startIcon={<PackagePlus />}
          onClick={(event) => {
            opener.current = event.currentTarget;
            navigate("/products?new");
          }}
        >
          Add product
        </Button>
      }
    >
      <ActionsContext value={actions}>
        <dl className="grid gap-3 @lg/page:grid-cols-2 @4xl/page:grid-cols-4">
          <Stat
            label="Active products"
            value={count(active.length)}
            hint={`${count(products.length - active.length)} draft or archived`}
          />
          <Stat label="Units in stock" value={count(units)} hint="Across active products" />
          <Stat label="Stock value" value={money(stockValue)} hint="At retail price" />
          <Stat label="Sold, 30 days" value={count(sold)} hint="Units, all channels" />
        </dl>

        {needing.length > 0 ? (
          <Alert tone="warning">
            <AlertTitle>
              {count(needing.length)} {needing.length === 1 ? "product needs" : "products need"}{" "}
              restocking
            </AlertTitle>
            <AlertDescription>
              {needing
                .slice(0, 3)
                .map((product) => product.name)
                .join(", ")}
              {needing.length > 3 ? ` and ${count(needing.length - 3)} more` : ""} are at or below
              their reorder point.
            </AlertDescription>
            <AlertActions>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setStock("attention");
                  setCollection("all");
                  setSearch("");
                }}
              >
                Show them
              </Button>
            </AlertActions>
          </Alert>
        ) : null}

        <section aria-label="Catalog" className="grid gap-4">
          <div className="grid gap-3 rounded-xl border bg-surface p-3 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full @lg/page:w-64">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="search"
                  aria-label="Search products"
                  placeholder="Search name or SKU…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="ps-8"
                />
              </div>
              <Select value={stock} onValueChange={(value) => setStock(value as StockFilter)}>
                <SelectTrigger aria-label="Stock level" className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(stockFilters) as StockFilter[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {stockFilters[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(value) => setSort(value as SortKey)}>
                <SelectTrigger aria-label="Sort by" className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(sorts) as SortKey[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {sorts[key].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <SegmentedControl
                aria-label="View"
                className="ms-auto"
                value={view}
                onValueChange={setView}
                options={[
                  {
                    value: "grid",
                    label: (
                      <>
                        <LayoutGrid aria-hidden="true" className="size-3.5" />
                        Grid
                      </>
                    ),
                  },
                  {
                    value: "table",
                    label: (
                      <>
                        <Table2 aria-hidden="true" className="size-3.5" />
                        Table
                      </>
                    ),
                  },
                ]}
              />
            </div>
            <ChipGroup
              label="Collection"
              value={collection}
              onChange={setCollection}
              options={[
                { value: "all", label: "All", count: bySearchAndStock.length },
                ...collections.map((name) => ({
                  value: name,
                  label: name,
                  count: bySearchAndStock.filter((product) => product.collection === name).length,
                })),
              ]}
            />
          </div>

          <p id={listId} role="status" className="text-sm text-muted-foreground">
            {count(shown.length)} {shown.length === 1 ? "product" : "products"}
            {filtering ? " match" : ""} · {sorts[sort].label.toLowerCase()}
          </p>

          {shown.length === 0 ? (
            <div className="grid justify-items-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
                <SearchX aria-hidden="true" className="size-5" />
              </span>
              <p className="font-heading text-lg font-semibold">No products match</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Try another collection or stock level, or search by SKU.
              </p>
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset filters
              </Button>
            </div>
          ) : view === "grid" ? (
            <ul
              aria-labelledby={listId}
              className="grid gap-4 @md/page:grid-cols-2 @3xl/page:grid-cols-3 @6xl/page:grid-cols-4"
            >
              {shown.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <DataTable
              caption="Products"
              hideCaption
              columns={columns}
              data={shown}
              getRowId={(product) => product.id}
              getRowLabel={(product) => product.name}
              selectable
              bulkActions={(rows, clear) => (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    startIcon={<Archive />}
                    onClick={() => {
                      for (const product of rows) {
                        store.saveProduct({ ...product, status: "archived" });
                      }
                      toast.success(`${count(rows.length)} products archived`);
                      store.log({
                        action: "archived",
                        target: `${count(rows.length)} products`,
                        href: "/products",
                        tone: "warning",
                      });
                      clear();
                    }}
                  >
                    Archive
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    startIcon={<Trash2 />}
                    onClick={() => actions.remove(rows, clear)}
                  >
                    Delete
                  </Button>
                </>
              )}
              exportOptions={{ filename: `aksum-products-${isoDay(store.now)}` }}
              columnOrdering
              densityControl
              pageSizeOptions={[10, 25, 50]}
              locale="en-US"
            />
          )}
        </section>

        <Drawer
          open={editorOpen}
          onOpenChange={(open) => {
            if (!open) navigate("/products");
          }}
        >
          <DrawerContent
            side="end"
            size="lg"
            className="@container"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              const element = opener.current;
              opener.current = null;
              if (element?.isConnected) element.focus();
              else focusMain();
            }}
          >
            <DrawerHeader>
              <DrawerTitle>{editing ? `Edit ${editing.name}` : "Add a product"}</DrawerTitle>
              <DrawerDescription>
                {editing
                  ? `${editing.sku} · ${count(editing.soldLast30Days)} sold in the last 30 days`
                  : "New products start as drafts until you make them active."}
              </DrawerDescription>
            </DrawerHeader>
            {editorOpen ? (
              <ProductForm
                key={editing?.id ?? "new"}
                product={editing}
                products={products}
                onSaved={(product) => {
                  store.saveProduct(product);
                  toast.success(editing ? `${product.name} saved` : `${product.name} added`, {
                    description: `${product.sku} · ${money(product.price)}`,
                  });
                  store.log({
                    action: editing ? "updated" : "added product",
                    target: product.name,
                    href: "/products",
                    tone: editing ? "neutral" : "success",
                  });
                  navigate("/products");
                }}
              />
            ) : null}
          </DrawerContent>
        </Drawer>
      </ActionsContext>
    </DashboardPage>
  );
}
