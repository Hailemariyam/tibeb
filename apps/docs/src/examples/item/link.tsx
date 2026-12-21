import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@tibeb-ui/ui";
import { ArrowRight, BookOpen, ChevronRight, Table2 } from "lucide-react";

export default function ItemLink() {
  return (
    <div className="grid w-full max-w-lg gap-3">
      <Item asChild variant="outline">
        <a href="#/components/table">
          <ItemMedia variant="icon">
            <Table2 aria-hidden="true" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Table</ItemTitle>
            <ItemDescription>Semantic rows and columns for invoices and schedules.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <ChevronRight
              aria-hidden="true"
              className="size-4 text-muted-foreground rtl:rotate-180"
            />
          </ItemActions>
        </a>
      </Item>
      <Item asChild variant="muted" size="sm">
        <a href="#/components/data-table">
          <ItemMedia>
            <BookOpen aria-hidden="true" className="size-4" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Data table: sorting, filtering and pagination</ItemTitle>
          </ItemContent>
          <ItemActions>
            <ArrowRight
              aria-hidden="true"
              className="size-4 text-muted-foreground rtl:rotate-180"
            />
          </ItemActions>
        </a>
      </Item>
    </div>
  );
}
