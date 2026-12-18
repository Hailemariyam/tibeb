import { Button } from "@tibeb-ui/ui";

export default function ButtonVariants() {
  return (
    <>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="accent">Accent</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
      <Button variant="destructive">Delete</Button>
      <div className="rounded-lg bg-primary p-2">
        <Button variant="inverse">Inverse</Button>
      </div>
    </>
  );
}
