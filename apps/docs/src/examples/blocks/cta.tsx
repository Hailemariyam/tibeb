import { CtaSection, NewsletterSection } from "@tibeb-ui/blocks";
import { toast } from "@tibeb-ui/feedback";
import { Button, Link, LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";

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

export default function CtaExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <div className="w-full overflow-hidden rounded-lg border">
        <CtaSection
          title="The September cohort starts in 12 weeks"
          description="Applications take 20 minutes. We reply to everyone within two weeks."
          actions={
            <Button asChild size="lg" variant="inverse">
              <Link unstyled href="/apply">
                Start your application
              </Link>
            </Button>
          }
        />
        <NewsletterSection
          title="Not ready yet?"
          description="Get one email a month with free lessons and intake dates."
          note="Unsubscribe in one click. Demo: try taken@example.com."
          onSubscribe={async (email) => {
            await new Promise<void>((resolve) => setTimeout(resolve, 700));
            if (email === "taken@example.com")
              throw new Error("That address is already subscribed.");
          }}
        />
      </div>
    </LinkProvider>
  );
}
