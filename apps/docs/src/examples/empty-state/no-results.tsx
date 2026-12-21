import { EmptyState } from "@tibeb-ui/feedback";
import { Button, Input } from "@tibeb-ui/ui";
import { SearchX } from "lucide-react";
import { useState } from "react";

const customers = ["Abyssinia Coffee Co.", "Selam Kitchen", "Tana Logistics", "Abay Textiles"];

export default function EmptyStateNoResults() {
  const [query, setQuery] = useState("Abebe");
  const matches = customers.filter((name) => name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="grid w-full max-w-md gap-3">
      <Input
        type="search"
        aria-label="Search customers"
        placeholder="Search customers…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <p role="status" className="sr-only">
        {matches.length} customers found
      </p>
      {matches.length > 0 ? (
        <ul aria-label="Customers" className="divide-y rounded-lg border bg-surface text-sm">
          {matches.map((name) => (
            <li key={name} className="px-4 py-2.5">
              {name}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          level={3}
          size="sm"
          icon={<SearchX />}
          title={`No customers match “${query}”`}
          description="Check the spelling, or search by phone number or TIN instead."
          actions={
            <Button variant="outline" size="sm" onClick={() => setQuery("")}>
              Clear search
            </Button>
          }
        />
      )}
    </div>
  );
}
