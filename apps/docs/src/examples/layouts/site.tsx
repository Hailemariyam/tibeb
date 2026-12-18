import { toast } from "@tibeb-ui/feedback";
import { SiteFooter, SiteHeader, SiteLayout } from "@tibeb-ui/layouts";
import { Button, Link, LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";
import { Mountain } from "lucide-react";

// In your app this is your router's link. Here it shows where each link goes instead of leaving.
function PreviewLink({ href, onClick, children, ...props }: LinkComponentProps) {
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        toast.info(`Opens ${href}`);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

const links = [
  { label: "Tours", href: "/tours" },
  { label: "Destinations", href: "/destinations" },
  { label: "Journal", href: "/journal" },
  { label: "About", href: "/about" },
];

// A phone-width frame: the header folds its navigation into a menu below 48rem.
export default function SiteLayoutExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <SiteLayout
        landmark={false}
        className="min-h-[34rem] w-full max-w-[24rem] overflow-hidden rounded-2xl border shadow-lg"
        header={
          <SiteHeader
            landmark={false}
            sticky={false}
            currentPath="/tours/simien"
            brand={
              <Link
                unstyled
                href="/"
                className="flex items-center gap-2 rounded-md font-heading font-semibold"
              >
                <Mountain aria-hidden="true" className="size-5 text-primary" />
                Simien Trails
              </Link>
            }
            links={links}
            actions={
              <Button asChild>
                <Link unstyled href="/book">
                  Book a trek
                </Link>
              </Button>
            }
          />
        }
        footer={
          <SiteFooter
            landmark={false}
            columns={[
              { title: "Treks", links: links.slice(0, 2) },
              { title: "Company", links: links.slice(2) },
            ]}
            legal={<span>© 2026 Simien Trails. Demo content.</span>}
          />
        }
      >
        <div className="grid gap-3 px-4 py-10">
          <p className="text-sm font-semibold text-primary-emphasis">Tours · 4 days</p>
          <p className="font-heading text-2xl font-semibold">Simien Mountains trek</p>
          <p className="text-muted-foreground">
            Walk the escarpment from Sankaber to Chennek with a local scout and cook. Open the menu
            to see the navigation fold away.
          </p>
        </div>
      </SiteLayout>
    </LinkProvider>
  );
}
