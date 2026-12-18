import { Button } from "@tibeb-ui/ui";
import { BookOpen } from "lucide-react";

export default function ButtonAsLink() {
  return (
    <Button asChild variant="outline" startIcon={<BookOpen />}>
      <a href="#/getting-started/installation">Read the installation guide</a>
    </Button>
  );
}
