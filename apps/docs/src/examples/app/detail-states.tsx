import { toast } from "@tibeb-ui/feedback";
import { DetailPage } from "@tibeb-ui/pages";
import { Label, LinkProvider, RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";
import { useId, useState } from "react";
import { PreviewLink } from "../website/kuraz-content";

type State = "loading" | "error";

export default function DetailStatesExample() {
  const [state, setState] = useState<State>("loading");
  const id = useId();

  return (
    <div className="grid w-full gap-6">
      <RadioGroup
        aria-label="State to show"
        value={state}
        onValueChange={(value) => setState(value as State)}
        className="flex flex-wrap gap-x-6 gap-y-2"
      >
        <div className="flex items-center gap-2">
          <RadioGroupItem id={`${id}-loading`} value="loading" />
          <Label htmlFor={`${id}-loading`}>Loading</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem id={`${id}-error`} value="error" />
          <Label htmlFor={`${id}-error`}>Load error</Label>
        </div>
      </RadioGroup>
      <LinkProvider linkComponent={PreviewLink}>
        <DetailPage
          title="Customer"
          breadcrumbs={[{ label: "Customers", href: "/customers" }, { label: "Customer" }]}
          loading={state === "loading"}
          error={
            state === "error"
              ? "This customer couldn't be loaded. It may have been deleted."
              : undefined
          }
          onRetry={() => toast("Trying again…")}
        />
      </LinkProvider>
    </div>
  );
}
