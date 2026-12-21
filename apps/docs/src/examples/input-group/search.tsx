import { useKeyboardShortcut } from "@tibeb-ui/hooks";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@tibeb-ui/ui";
import { Search, X } from "lucide-react";
import { useRef, useState } from "react";

const products = [
  "Yirgacheffe beans, 500 g",
  "Sidama beans, 1 kg",
  "Guji beans, 250 g",
  "Jebena clay pot",
  "Sini cups, set of 6",
  "Berbere spice, 250 g",
  "Teff flour, 5 kg",
  "Mesob basket",
];

export default function InputGroupSearch() {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useKeyboardShortcut("/", () => input.current?.focus());

  const matches = products.filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="grid w-full max-w-md gap-3">
      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          ref={input}
          type="search"
          aria-label="Search products"
          aria-keyshortcuts="/"
          placeholder="Search products…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          // The add-on below clears the field, so the browser's own clear button is hidden.
          className="[&::-webkit-search-cancel-button]:appearance-none"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText role="status" className="tabular-nums">
            {matches.length} {matches.length === 1 ? "result" : "results"}
          </InputGroupText>
          {query ? (
            <InputGroupButton
              size="icon-xs"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
            >
              <X aria-hidden="true" />
            </InputGroupButton>
          ) : (
            <kbd
              aria-hidden="true"
              className="grid h-5 min-w-5 place-items-center rounded border bg-muted px-1 font-mono text-xs text-muted-foreground"
            >
              /
            </kbd>
          )}
        </InputGroupAddon>
      </InputGroup>
      <ul className="grid gap-1 text-sm" aria-label="Matching products">
        {matches.slice(0, 4).map((name) => (
          <li key={name} className="rounded-md px-3 py-1.5 even:bg-muted/50">
            {name}
          </li>
        ))}
        {matches.length === 0 ? (
          <li className="px-3 py-1.5 text-muted-foreground">No products match “{query}”.</li>
        ) : null}
      </ul>
    </div>
  );
}
