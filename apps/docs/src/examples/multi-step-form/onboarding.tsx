import { toast } from "@tibeb-ui/feedback";
import { FormErrorSummary, FormField, MultiStepForm, useZodForm } from "@tibeb-ui/forms";
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@tibeb-ui/ui";
import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { useWatch, type Control } from "react-hook-form";
import { z } from "zod";

const banks = ["Commercial Bank of Ethiopia", "Awash Bank", "Dashen Bank", "Telebirr"] as const;

const schema = z
  .object({
    businessName: z.string().trim().min(2, "Enter the business name as registered"),
    tin: z.string().regex(/^\d{10}$/, "Enter the 10-digit TIN, numbers only"),
    contactName: z.string().trim().min(2, "Enter the contact person's full name"),
    phone: z
      .string()
      .transform((value) => value.replace(/[\s-]/g, ""))
      .pipe(z.string().regex(/^(\+251|0)9\d{8}$/, "Enter a mobile number like 0911 234 567")),
    bank: z.enum(banks, "Choose where payouts go"),
    account: z.string().min(1, "Enter the account or wallet number"),
    weeklyPayouts: z.boolean(),
  })
  .refine((values) => values.bank !== "Telebirr" || /^(\+251|0)9\d{8}$/.test(values.account), {
    path: ["account"],
    message: "Telebirr payouts need the wallet's mobile number, like 0911 234 567",
  });

type Values = z.input<typeof schema>;

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function Review({ control }: { control: Control<Values> }) {
  const values = useWatch({ control });
  const rows: [string, string | undefined][] = [
    ["Business", values.businessName],
    ["TIN", values.tin],
    ["Contact", values.contactName],
    ["Mobile", values.phone],
    ["Payout to", values.bank ? `${values.bank} · ${values.account ?? ""}` : undefined],
    ["Schedule", values.weeklyPayouts ? "Weekly, every Monday" : "Daily"],
  ];
  return (
    <dl className="grid gap-x-6 gap-y-2 rounded-lg border p-4 text-sm sm:grid-cols-[auto_1fr]">
      {rows.map(([term, detail]) => (
        <div key={term} className="contents">
          <dt className="text-muted-foreground">{term}</dt>
          <dd className="font-medium break-words">{detail || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function MultiStepOnboarding() {
  const [done, setDone] = useState<string | null>(null);
  const form = useZodForm(schema, {
    defaultValues: {
      businessName: "",
      tin: "",
      contactName: "",
      phone: "",
      bank: undefined,
      account: "",
      weeklyPayouts: false,
    },
  });

  if (done) {
    return (
      <div className="grid w-full max-w-2xl justify-items-center gap-3 rounded-xl border bg-surface p-8 text-center shadow-sm">
        <span className="flex size-10 items-center justify-center rounded-full bg-success-soft text-success-emphasis">
          <CircleCheck aria-hidden="true" className="size-5" />
        </span>
        <p role="status" className="font-medium">
          {done} is ready to accept payments.
        </p>
        <p className="text-sm text-muted-foreground">Payouts start after your first sale.</p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            form.reset();
            setDone(null);
          }}
        >
          Start again
        </Button>
      </div>
    );
  }

  return (
    <MultiStepForm
      form={form}
      aria-label="Merchant onboarding"
      className="w-full max-w-2xl rounded-xl border bg-surface p-5 shadow-sm sm:p-8"
      labels={{ submit: "Create merchant account" }}
      footer={<FormErrorSummary />}
      onSubmit={async (values) => {
        await wait(1000);
        toast.success("Merchant account created");
        setDone(values.businessName);
      }}
      steps={[
        {
          id: "business",
          title: "Business details",
          description: "As shown on your trade license.",
          fields: ["businessName", "tin"],
          content: (
            <>
              <FormField
                control={form.control}
                name="businessName"
                label="Business name"
                required
                render={({ field }) => <Input autoComplete="organization" {...field} />}
              />
              <FormField
                control={form.control}
                name="tin"
                label="TIN"
                required
                description="10 digits, numbers only."
                render={({ field }) => <Input inputMode="numeric" maxLength={10} {...field} />}
              />
            </>
          ),
        },
        {
          id: "contact",
          title: "Contact person",
          description: "We call this person about payouts and disputes.",
          fields: ["contactName", "phone"],
          content: (
            <>
              <FormField
                control={form.control}
                name="contactName"
                label="Full name"
                required
                render={({ field }) => <Input autoComplete="name" {...field} />}
              />
              <FormField
                control={form.control}
                name="phone"
                label="Mobile number"
                required
                render={({ field }) => <Input type="tel" autoComplete="tel" {...field} />}
              />
            </>
          ),
        },
        {
          id: "payout",
          title: "Payouts",
          description: "Where your earnings are sent.",
          fields: ["bank", "account", "weeklyPayouts"],
          content: (
            <>
              <FormField
                control={form.control}
                name="bank"
                label="Bank or wallet"
                required
                render={({ field: { value, onChange, onBlur, ref, name } }) => (
                  <Select value={value ?? ""} onValueChange={onChange} name={name}>
                    <SelectTrigger ref={ref} onBlur={onBlur}>
                      <SelectValue placeholder="Choose a bank or wallet" />
                    </SelectTrigger>
                    <SelectContent>
                      {banks.map((bank) => (
                        <SelectItem key={bank} value={bank}>
                          {bank}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FormField
                control={form.control}
                name="account"
                label="Account or wallet number"
                required
                render={({ field }) => <Input inputMode="numeric" {...field} />}
              />
              <FormField
                control={form.control}
                name="weeklyPayouts"
                label="Pay out weekly instead of daily"
                description="Weekly payouts are sent every Monday and have no transfer fee."
                orientation="horizontal"
                render={({ field: { value, onChange, ...field } }) => (
                  <Switch checked={value} onCheckedChange={onChange} {...field} />
                )}
              />
            </>
          ),
        },
        {
          id: "review",
          title: "Review",
          description: "Check the details, then create the account.",
          content: <Review control={form.control} />,
        },
      ]}
    />
  );
}
