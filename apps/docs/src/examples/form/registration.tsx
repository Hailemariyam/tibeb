import { toast } from "@tibeb-ui/feedback";
import { Form, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import {
  Checkbox,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { z } from "zod";

const regions = [
  "Addis Ababa",
  "Afar",
  "Amhara",
  "Dire Dawa",
  "Oromia",
  "Sidama",
  "Somali",
  "Tigray",
] as const;

const schema = z.object({
  businessName: z.string().trim().min(2, "Enter the business name as registered"),
  tin: z.string().regex(/^\d{10}$/, "Enter the 10-digit TIN, numbers only"),
  email: z.email("Enter an email like finance@company.et"),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(\+251|0)9\d{8}$/, "Enter a mobile number like 0911 234 567")),
  region: z.enum(regions, "Choose the region you operate in"),
  terms: z.boolean().refine((accepted) => accepted, "Accept the merchant terms to continue"),
});

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export default function FormRegistration() {
  const form = useZodForm(schema, {
    defaultValues: {
      businessName: "",
      tin: "",
      email: "",
      phone: "",
      region: undefined,
      terms: false,
    },
  });

  return (
    <Form
      form={form}
      aria-label="Register a merchant"
      className="grid w-full max-w-md gap-5"
      onSubmit={async (values) => {
        await wait(1000);
        toast.success(`${values.businessName} registered`, {
          description: `Confirmation sent to ${values.email}.`,
        });
        form.reset();
      }}
    >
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
        description="10 digits, from your registration certificate."
        render={({ field }) => <Input inputMode="numeric" maxLength={10} {...field} />}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="email"
          label="Finance email"
          required
          render={({ field }) => <Input type="email" autoComplete="email" {...field} />}
        />
        <FormField
          control={form.control}
          name="phone"
          label="Mobile number"
          required
          render={({ field }) => <Input type="tel" autoComplete="tel" {...field} />}
        />
      </div>
      <FormField
        control={form.control}
        name="region"
        label="Region"
        required
        render={({ field: { value, onChange, onBlur, ref, name, disabled } }) => (
          <Select value={value ?? ""} onValueChange={onChange} name={name} disabled={disabled}>
            <SelectTrigger ref={ref} onBlur={onBlur}>
              <SelectValue placeholder="Choose a region" />
            </SelectTrigger>
            <SelectContent>
              {regions.map((region) => (
                <SelectItem key={region} value={region}>
                  {region}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      <FormField
        control={form.control}
        name="terms"
        label="I accept the merchant terms and fee schedule"
        orientation="horizontal"
        render={({ field: { value, onChange, ...field } }) => (
          <Checkbox
            checked={value}
            onCheckedChange={(checked) => onChange(checked === true)}
            {...field}
          />
        )}
      />
      <FormSubmit className="justify-self-start" loadingText="Registering…">
        Register merchant
      </FormSubmit>
    </Form>
  );
}
