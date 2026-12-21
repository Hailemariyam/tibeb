import { toast } from "@tibeb-ui/feedback";
import { Form, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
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
  email: z.email("Enter an email like finance@company.example"),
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
      className="w-full max-w-lg"
      onSubmit={async (values) => {
        await wait(1000);
        toast.success(`${values.businessName} registered`, {
          description: `Confirmation sent to ${values.email}.`,
        });
        form.reset();
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Register a merchant</CardTitle>
          <CardDescription>
            Take card and mobile-money payments at your shop. It takes about two minutes.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5">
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
            render={({ field }) => (
              <Input inputMode="numeric" maxLength={10} placeholder="0012345678" {...field} />
            )}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="email"
              label="Finance email"
              required
              render={({ field }) => (
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder="finance@company.example"
                  {...field}
                />
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              label="Mobile number"
              required
              render={({ field }) => (
                <Input type="tel" autoComplete="tel" placeholder="0911 234 567" {...field} />
              )}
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
            description="1.5% per card payment, 0.8% per mobile-money payment. No monthly fee."
            orientation="horizontal"
            render={({ field: { value, onChange, ...field } }) => (
              <Checkbox
                checked={value}
                onCheckedChange={(checked) => onChange(checked === true)}
                {...field}
              />
            )}
          />
        </CardContent>
        <CardFooter className="justify-end border-t pt-card">
          <Button type="button" variant="ghost" onClick={() => form.reset()}>
            Clear
          </Button>
          <FormSubmit loadingText="Registering…">Register merchant</FormSubmit>
        </CardFooter>
      </Card>
    </Form>
  );
}
