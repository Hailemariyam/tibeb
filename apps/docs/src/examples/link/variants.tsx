import { Link } from "@tibeb-ui/ui";
import { ExternalLink } from "lucide-react";

export default function LinkVariants() {
  return (
    <div className="grid max-w-md gap-4 text-sm leading-6">
      <p>
        VAT is filed monthly through the{" "}
        <Link href="https://example.com/e-tax" target="_blank" rel="noreferrer">
          e-tax portal
          <ExternalLink aria-hidden="true" className="ms-1" />
          <span className="sr-only"> (opens in a new tab)</span>
        </Link>
        . Keep a copy of every receipt for five years.
      </p>
      {/* A quieter link for footers and fine print: muted until hovered, still underlined. */}
      <p className="text-muted-foreground">
        By continuing you accept the{" "}
        <Link
          href="#/components/link"
          className="font-normal text-muted-foreground decoration-muted-foreground/40 hover:text-foreground"
        >
          merchant agreement
        </Link>{" "}
        and the{" "}
        <Link
          href="#/components/link"
          className="font-normal text-muted-foreground decoration-muted-foreground/40 hover:text-foreground"
        >
          privacy notice
        </Link>
        .
      </p>
    </div>
  );
}
