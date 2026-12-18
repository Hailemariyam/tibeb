import { toast } from "@tibeb-ui/feedback";
import { CrudPage } from "@tibeb-ui/pages";
import { Button, Label, LinkProvider, RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";
import { Upload } from "lucide-react";
import { useId, useState } from "react";
import { PreviewLink } from "../website/kuraz-content";
import { customerColumns, customerForm } from "./kuraz-customers";

type State = "loading" | "error" | "empty";

const states: Array<{ value: State; label: string }> = [
  { value: "loading", label: "Loading" },
  { value: "error", label: "Load error" },
  { value: "empty", label: "No customers yet" },
];

export default function CustomerStatesExample() {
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
        {states.map((option) => (
          <div key={option.value} className="flex items-center gap-2">
            <RadioGroupItem id={`${id}-${option.value}`} value={option.value} />
            <Label htmlFor={`${id}-${option.value}`}>{option.label}</Label>
          </div>
        ))}
      </RadioGroup>
      <LinkProvider linkComponent={PreviewLink}>
        <CrudPage
          title="Customers"
          resource={{ singular: "customer", plural: "customers" }}
          columns={customerColumns}
          data={[]}
          getRowId={(customer) => customer.id}
          getRowLabel={(customer) => customer.name}
          pageSize={5}
          loading={state === "loading"}
          error={
            state === "error" ? "Customers couldn't be loaded. Check your connection." : undefined
          }
          onRetry={() => toast("Trying again…")}
          form={customerForm}
          onCreate={() => {
            throw new Error("This example doesn't save customers. Try the one above.");
          }}
          emptyActions={
            <Button
              variant="outline"
              startIcon={<Upload />}
              onClick={() => toast("Opens the import")}
            >
              Import from CSV
            </Button>
          }
        />
      </LinkProvider>
    </div>
  );
}
