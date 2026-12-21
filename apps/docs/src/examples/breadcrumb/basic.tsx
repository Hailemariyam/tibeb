import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@tibeb-ui/navigation";
import { Badge, Button } from "@tibeb-ui/ui";
import { House, Plus } from "lucide-react";

export default function BreadcrumbExample() {
  return (
    <header className="grid w-full max-w-2xl gap-3">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#/components/breadcrumb">
              <House aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Home</span>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#/components/breadcrumb">Customers</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Abyssinia Coffee Co.</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-xl font-semibold tracking-tight">Abyssinia Coffee Co.</h3>
          <Badge tone="success" size="sm">
            Active
          </Badge>
        </div>
        <Button size="sm" startIcon={<Plus />}>
          New invoice
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Wholesale customer since March 2024 · Bole, Addis Ababa · 42 invoices
      </p>
    </header>
  );
}
