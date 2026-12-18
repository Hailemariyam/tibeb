import { toast } from "@tibeb-ui/feedback";
import { Form, FormErrorSummary, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import { Input, Label, RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";
import { z } from "zod";

const banks = ["Commercial Bank of Ethiopia", "Awash Bank", "Dashen Bank"] as const;

const schema = z.object({
  holder: z.string().trim().min(2, "Enter the account holder's name"),
  bank: z.enum(banks, "Choose the bank that holds the account"),
  account: z.string().regex(/^\d{13}$/, "Enter the 13-digit account number"),
});

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export default function FormErrorSummaryExample() {
  // The summary takes focus after a failed submit instead of the first field.
  const form = useZodForm(schema, {
    shouldFocusError: false,
    defaultValues: { holder: "", bank: undefined, account: "" },
  });

  return (
    <Form
      form={form}
      aria-label="Payout account"
      className="grid w-full max-w-md gap-5"
      onSubmit={async (values) => {
        await wait(800);
        if (values.account.endsWith("0000")) {
          throw new Error(
            "The bank could not verify this account. Check the number and try again.",
          );
        }
        toast.success("Payout account saved", { description: `${values.bank} · ${values.holder}` });
      }}
    >
      <FormErrorSummary />
      <FormField
        control={form.control}
        name="holder"
        label="Account holder"
        render={({ field }) => <Input autoComplete="name" {...field} />}
      />
      <FormField
        control={form.control}
        name="bank"
        label="Bank"
        render={({ field: { value, onChange, ref, onBlur, name } }) => (
          <RadioGroup name={name} value={value ?? ""} onValueChange={onChange} onBlur={onBlur}>
            {banks.map((bank, index) => (
              <div key={bank} className="flex items-center gap-3">
                {/* The first option takes the ref, so focusing the field lands on a radio. */}
                <RadioGroupItem
                  id={`bank-${index}`}
                  value={bank}
                  ref={index === 0 ? ref : undefined}
                />
                <Label htmlFor={`bank-${index}`} className="font-normal">
                  {bank}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )}
      />
      <FormField
        control={form.control}
        name="account"
        label="Account number"
        description="Ends in 0000? The bank will reject it, so you can see a server error."
        render={({ field }) => <Input inputMode="numeric" maxLength={13} {...field} />}
      />
      <FormSubmit className="justify-self-start" loadingText="Verifying…">
        Save payout account
      </FormSubmit>
    </Form>
  );
}
