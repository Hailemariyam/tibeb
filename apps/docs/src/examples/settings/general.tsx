import { toast } from "@tibeb-ui/feedback";
import { FormField } from "@tibeb-ui/forms";
import { DangerZone, SettingsForm } from "@tibeb-ui/pages";
import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@tibeb-ui/ui";
import { useState } from "react";
import { z } from "zod";
import { business as savedBusiness, cities, wait } from "./kuraz-settings";

const businessSchema = z.object({
  name: z.string().trim().min(2, "Enter the business name"),
  tin: z.string().regex(/^\d{10}$/, "A TIN has 10 digits"),
  email: z.email("Enter an email address like accounts@example.com"),
  city: z.string().min(1, "Choose a city"),
  invoicePrefix: z
    .string()
    .trim()
    .max(6, "Use 6 characters or fewer")
    .regex(/^[A-Z0-9-]*$/, "Use capital letters, numbers and dashes"),
});

export default function GeneralSettingsExample() {
  const [business, setBusiness] = useState(savedBusiness);

  return (
    <div className="grid w-full gap-6">
      <SettingsForm
        title="Business details"
        description="Shown on every invoice and receipt you send."
        schema={businessSchema}
        values={business}
        footerNote="Changes apply to new invoices."
        onSave={async (values) => {
          await wait(700);
          setBusiness(values);
        }}
      >
        {(form) => (
          <div className="grid gap-5 @xl/card:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              label="Business name"
              render={({ field }) => <Input autoComplete="organization" {...field} />}
            />
            <FormField
              control={form.control}
              name="tin"
              label="Tax ID (TIN)"
              render={({ field }) => <Input inputMode="numeric" maxLength={10} {...field} />}
            />
            <FormField
              control={form.control}
              name="email"
              label="Billing email"
              description="Replies to your invoices arrive here."
              render={({ field }) => <Input type="email" autoComplete="email" {...field} />}
            />
            <FormField
              control={form.control}
              name="city"
              label="City"
              render={({ field: { value, onChange, onBlur, ref, name, disabled } }) => (
                <Select value={value} onValueChange={onChange} name={name} disabled={disabled}>
                  <SelectTrigger ref={ref} onBlur={onBlur}>
                    <SelectValue placeholder="Choose a city" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FormField
              control={form.control}
              name="invoicePrefix"
              label="Invoice number prefix"
              description="AB- makes numbers like AB-0412."
              render={({ field }) => <Input className="max-w-40" {...field} />}
            />
          </div>
        )}
      </SettingsForm>
      <DangerZone
        description="These can't be undone."
        actions={[
          {
            id: "reset-numbering",
            title: "Restart invoice numbering",
            description:
              "The next invoice starts again at 0001. Use it at the start of a fiscal year.",
            actionLabel: "Restart numbering",
            confirmTitle: "Restart invoice numbering?",
            confirmDescription:
              "Your next invoice will be AB-0001. Past invoices keep their numbers.",
            onConfirm: async () => {
              await wait(600);
              toast.success("Numbering restarts at AB-0001");
            },
          },
          {
            id: "delete",
            title: "Delete this workspace",
            description: "Removes every invoice, customer and payment record for good.",
            actionLabel: "Delete workspace",
            confirmTitle: `Delete ${business.name}?`,
            confirmDescription:
              "Everyone loses access at once, and the records can't be recovered. Download what you need first.",
            confirmText: business.name,
            onConfirm: async () => {
              await wait(800);
              toast.success("In a real app, the workspace would now be deleted");
            },
          },
        ]}
      />
    </div>
  );
}
