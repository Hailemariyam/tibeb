import { toast } from "@tibeb-ui/feedback";
import { AuthLayout, AuthQuote, type AuthLayoutVariant } from "@tibeb-ui/layouts";
import { LoginPage } from "@tibeb-ui/pages";
import {
  Label,
  type LinkComponentProps,
  LinkProvider,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { Landmark } from "lucide-react";
import { useState } from "react";

// In your app this is your router's link. Here it shows where each link goes instead of leaving.
function PreviewLink({ href, onClick, children, ...props }: LinkComponentProps) {
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        toast.info(`Opens ${href}`);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

const variants: Record<AuthLayoutVariant, string> = {
  split: "Split, with a brand panel",
  centered: "Centered card",
  simple: "Simple",
};

export default function AuthLayoutVariants() {
  const [variant, setVariant] = useState<AuthLayoutVariant>("split");
  const [side, setSide] = useState<"start" | "end">("end");
  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap gap-4">
        <div className="grid w-full max-w-60 gap-2">
          <Label htmlFor="auth-layout-variant">Variant</Label>
          <Select value={variant} onValueChange={(value) => setVariant(value as AuthLayoutVariant)}>
            <SelectTrigger id="auth-layout-variant">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(variants).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {variant === "split" ? (
          <div className="grid w-full max-w-40 gap-2">
            <Label htmlFor="auth-layout-side">Brand panel</Label>
            <Select value={side} onValueChange={(value) => setSide(value as "start" | "end")}>
              <SelectTrigger id="auth-layout-side">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="end">At the end</SelectItem>
                <SelectItem value="start">At the start</SelectItem>
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>
      <LinkProvider linkComponent={PreviewLink}>
        <AuthLayout
          variant={variant}
          asidePosition={side}
          landmark={false}
          className="min-h-[42rem] w-full rounded-lg border"
          brand={
            <span className="flex items-center gap-2 font-heading text-lg font-semibold">
              <Landmark aria-hidden="true" className="size-5 text-primary" />
              Abay Microfinance
            </span>
          }
          topAction={<span>Help line 8155</span>}
          footer={<span>Licensed by the National Bank of Ethiopia · Demo data</span>}
          aside={
            <AuthQuote
              quote="I applied for a loan for my tailoring shop on my phone and had the money the same week."
              name="Meseret Alemu"
              jobTitle="Tailor, Bahir Dar"
            />
          }
        >
          <LoginPage
            identifier="phone"
            onSubmit={async () => {
              await new Promise((resolve) => setTimeout(resolve, 700));
              toast.success("Signed in");
            }}
            forgotPasswordHref="/forgot-password"
            registerHref="/open-account"
          />
        </AuthLayout>
      </LinkProvider>
    </div>
  );
}
