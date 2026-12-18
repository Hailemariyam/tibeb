import { HeroBadge, HeroSection } from "@tibeb-ui/blocks";
import { toast } from "@tibeb-ui/feedback";
import { Button, Link, LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";
import { PlayCircle } from "lucide-react";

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

export default function HeroCentered() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <HeroSection
        className="rounded-lg border"
        eyebrow={
          <HeroBadge label="2026 intake">Applications for the September cohort are open</HeroBadge>
        }
        title="Learn software engineering in Addis Ababa, then get hired"
        description="Lalibela Academy is a 9-month, full-time program taught by working engineers, with paid placements at partner companies."
        actions={
          <>
            <Button asChild size="lg">
              <Link unstyled href="/apply">
                Apply by 30 June
              </Link>
            </Button>
            <Button size="lg" variant="outline" startIcon={<PlayCircle />}>
              Watch a class
            </Button>
          </>
        }
        footnote="Scholarships cover full tuition for 40% of students."
      />
    </LinkProvider>
  );
}
