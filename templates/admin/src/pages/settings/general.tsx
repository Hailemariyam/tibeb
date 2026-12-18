import { toast } from "@tibeb-ui/feedback";
import { Form, FormErrorSummary, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import { useConfirm } from "@tibeb-ui/overlays";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@tibeb-ui/ui";
import { CirclePause, CirclePlay, Store, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { z } from "zod";
import { BRAND } from "../../config/dashboard.js";
import { dateTime } from "../../lib/format.js";
import { useAdminStore } from "../../state/store.js";
import { SaveStatus, SettingsCard, wait } from "./shared.js";

const currencies = [
  { value: "ETB", label: "Ethiopian birr (ETB)" },
  { value: "USD", label: "US dollar (USD)" },
] as const;

const timezones = [
  { value: "Africa/Addis_Ababa", label: "Addis Ababa (EAT, UTC+3)" },
  { value: "Africa/Nairobi", label: "Nairobi (EAT, UTC+3)" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "America/New_York", label: "New York (ET)" },
] as const;

const schema = z.object({
  storeName: z.string().trim().min(2, "Enter the name customers know the store by"),
  legalName: z.string().trim().min(2, "Enter the registered business name"),
  supportEmail: z.email("Enter an email like care@aksumatelier.example"),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(\+251|0)9\d{8}$/, "Enter a mobile number like +251 911 234 567")),
  currency: z.enum(["ETB", "USD"], "Choose the currency prices are shown in"),
  timezone: z.enum(
    ["Africa/Addis_Ababa", "Africa/Nairobi", "Europe/London", "America/New_York"],
    "Choose the store's time zone",
  ),
  address: z.string().trim().min(8, "Enter the street address of the flagship"),
});

const initialValues: z.input<typeof schema> = {
  storeName: BRAND,
  legalName: "Aksum Atelier PLC",
  supportEmail: "care@aksumatelier.example",
  phone: "+251 911 482 300",
  currency: "ETB",
  timezone: "Africa/Addis_Ababa",
  address: "Bole Road, Atlas building, 3rd floor, Addis Ababa",
};

function StoreDetails() {
  const [saved, setSaved] = useState<string | null>(null);
  const form = useZodForm(schema, { defaultValues: initialValues });
  const dirty = form.formState.isDirty;

  return (
    <Form
      form={form}
      aria-label="Store details"
      className="grid gap-6"
      onSubmit={async (values) => {
        await wait();
        form.reset({ ...values, phone: form.getValues("phone") });
        setSaved(`Store details saved at ${dateTime(new Date())}.`);
        toast.success("Store details saved", {
          description: `${values.storeName} is updated everywhere customers see it.`,
        });
      }}
    >
      <SettingsCard
        title="Store details"
        description="Shown on receipts, invoices and the online store."
        footer={
          <>
            <SaveStatus message={dirty ? null : saved} className="me-auto" />
            {dirty ? (
              <Button variant="ghost" onClick={() => form.reset()}>
                Discard
              </Button>
            ) : null}
            <FormSubmit>Save changes</FormSubmit>
          </>
        }
      >
        <div className="grid gap-5">
          <FormErrorSummary />
          <div className="grid gap-5 @2xl/page:grid-cols-2">
            <FormField
              control={form.control}
              name="storeName"
              label="Store name"
              required
              render={({ field }) => <Input autoComplete="organization" {...field} />}
            />
            <FormField
              control={form.control}
              name="legalName"
              label="Legal name"
              required
              description="As registered with the Ministry of Trade."
              render={({ field }) => <Input {...field} />}
            />
            <FormField
              control={form.control}
              name="supportEmail"
              label="Customer care email"
              required
              render={({ field }) => <Input type="email" autoComplete="email" {...field} />}
            />
            <FormField
              control={form.control}
              name="phone"
              label="Customer care phone"
              required
              render={({ field }) => <Input type="tel" autoComplete="tel" {...field} />}
            />
            <FormField
              control={form.control}
              name="currency"
              label="Currency"
              required
              render={({ field: { value, onChange, onBlur, ref, name } }) => (
                <Select value={value} onValueChange={onChange} name={name}>
                  <SelectTrigger ref={ref} onBlur={onBlur}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((currency) => (
                      <SelectItem key={currency.value} value={currency.value}>
                        {currency.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FormField
              control={form.control}
              name="timezone"
              label="Time zone"
              required
              description="Reports and order times use it."
              render={({ field: { value, onChange, onBlur, ref, name } }) => (
                <Select value={value} onValueChange={onChange} name={name}>
                  <SelectTrigger ref={ref} onBlur={onBlur}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map((zone) => (
                      <SelectItem key={zone.value} value={zone.value}>
                        {zone.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="address"
            label="Flagship address"
            required
            render={({ field }) => <Textarea rows={2} autoComplete="street-address" {...field} />}
          />
        </div>
      </SettingsCard>
      {dirty ? (
        <div
          role="status"
          className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-xl border border-primary/30 bg-surface/95 px-4 py-3 shadow-lg backdrop-blur"
        >
          <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
          <p className="me-auto text-sm font-medium">You have unsaved changes.</p>
          <Button variant="ghost" size="sm" onClick={() => form.reset()}>
            Discard
          </Button>
          <FormSubmit size="sm">Save</FormSubmit>
        </div>
      ) : null}
    </Form>
  );
}

function DangerZone() {
  const confirm = useConfirm();
  const { log } = useAdminStore();
  const nameId = useId();
  const [paused, setPaused] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [closing, setClosing] = useState<string | null>(null);
  const matches = typed.trim() === BRAND;

  async function togglePause() {
    if (paused) {
      setPaused(false);
      toast.success("Online orders resumed");
      return;
    }
    const ok = await confirm({
      title: "Pause online orders?",
      description:
        "The online store shows a closed notice and takes no new orders. Boutiques keep selling, and open orders are still fulfilled.",
      confirmLabel: "Pause orders",
      tone: "destructive",
    });
    if (!ok) return;
    setPaused(true);
    log({ action: "paused", target: "online orders", tone: "warning", href: "/settings/general" });
    toast.warning("Online orders paused", { description: "Resume them here at any time." });
  }

  return (
    <SettingsCard
      title="Danger zone"
      description="Changes here affect every customer. They can be undone, but not instantly."
      tone="danger"
    >
      <ul className="grid divide-y">
        <li className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div className="grid gap-0.5">
            <p className="font-medium">
              {paused ? "Online orders are paused" : "Pause online orders"}
            </p>
            <p className="text-sm text-muted-foreground">
              Stop new online orders for a stocktake or holiday. Boutiques are not affected.
            </p>
          </div>
          <Button
            variant="outline"
            startIcon={paused ? <CirclePlay /> : <CirclePause />}
            onClick={() => void togglePause()}
          >
            {paused ? "Resume orders" : "Pause orders"}
          </Button>
        </li>
        <li className="flex flex-wrap items-center justify-between gap-4 pt-4">
          <div className="grid gap-0.5">
            <p className="font-medium">Close the store</p>
            <p className="text-sm text-muted-foreground">
              {closing ??
                "Closes the store after 30 days. Customer and order records are kept for seven years, as the law requires."}
            </p>
          </div>
          <Button
            variant="destructive"
            startIcon={<Store />}
            disabled={closing !== null}
            onClick={() => {
              setTyped("");
              setCloseOpen(true);
            }}
          >
            Close store…
          </Button>
        </li>
      </ul>

      <Dialog open={closeOpen} onOpenChange={setCloseOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TriangleAlert aria-hidden="true" className="size-5 text-destructive" />
              Close {BRAND}?
            </DialogTitle>
            <DialogDescription>
              The store stops taking orders in 30 days and the team loses access after that. You can
              reopen it until then.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!matches) return;
              const when = new Date(Date.now() + 30 * 86_400_000);
              setClosing(`Closing is scheduled for ${dateTime(when)}. Contact support to cancel.`);
              setCloseOpen(false);
              log({ action: "scheduled the closing of", target: BRAND, tone: "destructive" });
              toast.error("Store closing scheduled", {
                description: "You can cancel it any time in the next 30 days.",
              });
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor={nameId}>
                Type <span className="font-semibold">{BRAND}</span> to confirm
              </Label>
              <Input
                id={nameId}
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                autoComplete="off"
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Keep the store open</Button>
              </DialogClose>
              <Button type="submit" variant="destructive" disabled={!matches}>
                Close the store
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </SettingsCard>
  );
}

export function GeneralSettings() {
  return (
    <>
      <StoreDetails />
      <DangerZone />
    </>
  );
}
