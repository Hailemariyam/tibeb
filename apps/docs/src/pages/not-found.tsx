import { Button } from "@tibeb-ui/ui";
import { DocPage } from "../components/doc-page.js";
import { href } from "../router.js";

export function NotFoundPage() {
  return (
    <DocPage title="Page not found" description="This page does not exist or has moved.">
      <Button asChild>
        <a href={href("/")}>Back to the introduction</a>
      </Button>
    </DocPage>
  );
}
