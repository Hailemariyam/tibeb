import { toast } from "@tibeb-ui/feedback";
import { createColumnHelper, DataTable, type DataTableCardContext } from "@tibeb-ui/tables";
import { Badge, Button } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { ShoppingBasket } from "lucide-react";
import type { CSSProperties } from "react";

interface Book {
  id: string;
  title: string;
  author: string;
  genre: "Fiction" | "History" | "Children" | "Poetry";
  price: number;
  stock: number;
  hue: number;
}

const titles: Array<[string, string, Book["genre"]]> = [
  ["The Weaver of Gondar", "Meskerem Alemu", "Fiction"],
  ["Rivers of the Highlands", "Tewodros Kassa", "History"],
  ["Kebede and the Kite", "Almaz Desta", "Children"],
  ["Salt Road", "Yared Mulugeta", "Fiction"],
  ["Songs for the Rainy Season", "Hirut Bekele", "Poetry"],
  ["A Market in Harar", "Fikirte Lemma", "History"],
  ["The Lion Who Counted Stars", "Almaz Desta", "Children"],
  ["Coffee at Dawn", "Mekdes Tilahun", "Poetry"],
  ["The Last Caravan", "Yared Mulugeta", "Fiction"],
  ["Builders of Aksum", "Tewodros Kassa", "History"],
  ["Little Bird, Big Rain", "Selamawit Girma", "Children"],
  ["Letters from Bahir Dar", "Meskerem Alemu", "Fiction"],
];

const books: Book[] = titles.map(([title, author, genre], index) => ({
  id: `bk-${index + 1}`,
  title,
  author,
  genre,
  price: 280 + ((index * 137) % 520),
  stock: (index * 7) % 13,
  hue: (index * 47) % 360,
}));

const price = (value: number) => formatCurrency(value, "ETB", { locale: "en-GB" });

const column = createColumnHelper<Book>();
const columns = [
  column.accessor("title", { header: "Title" }),
  column.accessor("author", { header: "Author" }),
  column.accessor("genre", { header: "Genre", enableGlobalFilter: false }),
  column.accessor("price", {
    header: "Price",
    meta: { align: "end" },
    cell: (info) => price(info.getValue()),
  }),
  column.accessor("stock", { header: "In stock", meta: { align: "end" } }),
];

function stockBadge(stock: number) {
  if (stock === 0)
    return (
      <Badge tone="destructive" appearance="soft" size="sm">
        Sold out
      </Badge>
    );
  if (stock < 4)
    return (
      <Badge tone="warning" appearance="soft" size="sm">
        {stock} left
      </Badge>
    );
  return (
    <Badge tone="success" appearance="soft" size="sm">
      In stock
    </Badge>
  );
}

function BookCard(book: Book, { checkbox, selected }: DataTableCardContext) {
  return (
    <article
      aria-label={book.title}
      // A chosen card is outlined, not only checked, so the selection reads at a glance.
      className={`grid overflow-hidden rounded-xl border bg-surface shadow-xs transition-shadow motion-reduce:transition-none ${selected ? "border-primary ring-1 ring-primary" : ""}`}
    >
      {/* An abstract cover: a tinted panel with the title's first letter. */}
      <div
        aria-hidden="true"
        className="grid h-28 place-items-center bg-[oklch(0.92_0.05_var(--hue))] font-heading text-4xl font-semibold text-[oklch(0.4_0.08_var(--hue))] dark:bg-[oklch(0.32_0.05_var(--hue))] dark:text-[oklch(0.85_0.06_var(--hue))]"
        style={{ "--hue": book.hue } as CSSProperties}
      >
        {book.title.replace(/^(The|A)\s+/, "").charAt(0)}
      </div>
      <div className="grid gap-3 p-4">
        <div className="flex items-start gap-3">
          {checkbox}
          <div className="grid min-w-0 gap-0.5">
            <h3 className="font-medium">{book.title}</h3>
            <p className="text-sm text-muted-foreground">{book.author}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold tabular-nums">{price(book.price)}</p>
          {stockBadge(book.stock)}
        </div>
      </div>
    </article>
  );
}

export default function BooksExample() {
  return (
    <DataTable
      caption="Shewa Books catalog"
      columns={columns}
      data={books}
      getRowId={(book) => book.id}
      getRowLabel={(book) => book.title}
      searchable
      selectable
      facets={[
        {
          columnId: "genre",
          title: "Genre",
          options: ["Fiction", "History", "Children", "Poetry"].map((genre) => ({
            value: genre,
            label: genre,
          })),
        },
      ]}
      renderCard={BookCard}
      defaultView="grid"
      pageSize={6}
      pageSizeOptions={[6, 12]}
      bulkActions={(rows, clear) => (
        <Button
          size="sm"
          variant="outline"
          startIcon={<ShoppingBasket />}
          onClick={() => {
            toast.success(`${rows.length} books added to the order`);
            clear();
          }}
        >
          Add to order
        </Button>
      )}
      labels={{ search: "Search books", searchPlaceholder: "Search title or author…" }}
      locale="en-GB"
    />
  );
}
