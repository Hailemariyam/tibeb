import { toast } from "@tibeb-ui/feedback";
import { Button, Link, LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";

// Your router's link. It receives href and every anchor prop, and passes them on.
function RouterLink({ href, onClick, children, ...props }: LinkComponentProps) {
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        toast.info(`Client-side navigation to ${href}`);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

export default function LinkRouterExample() {
  return (
    <LinkProvider linkComponent={RouterLink}>
      <div className="grid max-w-md gap-4">
        <p>
          Read the <Link href="/guides/vat">VAT guide</Link> before your first filing, or open the{" "}
          <Link href="/reports">reports page</Link>.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link unstyled href="/invoices/new">
              New invoice
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link unstyled href="/customers">
              Customers
            </Link>
          </Button>
        </div>
      </div>
    </LinkProvider>
  );
}
