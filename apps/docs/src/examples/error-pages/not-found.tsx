import { toast } from "@tibeb/feedback";
import { NotFoundPage } from "@tibeb/pages";
import { type LinkComponentProps, LinkProvider } from "@tibeb/ui";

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

export default function NotFoundExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <NotFoundPage
        homeHref="/"
        onBack={() => toast.info("Goes back one page")}
        onSearch={(query) => toast.info(`Searches for “${query}”`)}
        links={[
          { label: "Orders", href: "/orders", description: "Track deliveries and returns" },
          { label: "Products", href: "/products", description: "Your catalogue and stock" },
          { label: "Help centre", href: "/help", description: "Guides and contact details" },
        ]}
      />
    </LinkProvider>
  );
}
