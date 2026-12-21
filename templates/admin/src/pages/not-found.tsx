import { DashboardLink, DashboardPage } from "@tibeb-ui/dashboard";
import { Compass } from "lucide-react";

export function NotFoundPage() {
  return (
    <DashboardPage title="Page not found" breadcrumbs={false}>
      <div className="grid justify-items-center gap-4 rounded-2xl border border-dashed px-6 py-16 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary-emphasis">
          <Compass aria-hidden="true" className="size-6" />
        </span>
        <div className="grid max-w-md gap-1">
          <p className="font-heading text-xl font-semibold">This page has moved or never existed</p>
          <p className="text-sm text-muted-foreground">
            Check the address, or start again from the overview.
          </p>
        </div>
        <DashboardLink
          href="/"
          className="inline-flex h-control-md items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Back to the overview
        </DashboardLink>
      </div>
    </DashboardPage>
  );
}
