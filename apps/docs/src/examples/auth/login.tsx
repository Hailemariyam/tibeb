import { toast } from "@tibeb-ui/feedback";
import { AuthHighlights, AuthLayout, AuthQuote } from "@tibeb-ui/layouts";
import { LoginPage } from "@tibeb-ui/pages";
import { Link, type LinkComponentProps, LinkProvider } from "@tibeb-ui/ui";
import { BadgePercent, Fingerprint, KeyRound, Store, Truck } from "lucide-react";

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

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

export default function LoginExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <AuthLayout
        landmark={false}
        className="min-h-[46rem] w-full"
        brand={
          <span className="flex items-center gap-2 font-heading text-lg font-semibold">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Store aria-hidden="true" className="size-4" />
            </span>
            Gebeya Seller
          </span>
        }
        footer={
          <>
            <span>© 2026 Gebeya Commerce</span>
            <Link href="/privacy">Privacy</Link>
            <Link href="/help">Help</Link>
          </>
        }
        aside={
          <div className="grid gap-12">
            <AuthHighlights
              title="Run your shop from one place"
              items={[
                {
                  icon: <Truck />,
                  title: "Same-day delivery in Addis Ababa",
                  description: "Riders pick up from your door before noon.",
                },
                {
                  icon: <BadgePercent />,
                  title: "Payouts every Friday",
                  description: "To your bank or mobile wallet, with no monthly fee.",
                },
              ]}
            />
            <AuthQuote
              quote="We moved our coffee roastery online in a weekend. Orders tripled by the holidays."
              name="Hanna Tesfaye"
              jobTitle="Owner, Sidama Roast House"
            />
          </div>
        }
      >
        <LoginPage
          onSubmit={async ({ identifier, password }) => {
            await wait(800);
            if (password !== "tibeb-demo") {
              throw new Error("That email and password don't match. Try again or reset it.");
            }
            toast.success("Signed in", { description: `Welcome back, ${identifier}.` });
          }}
          providers={[
            {
              id: "passkey",
              label: "a passkey",
              icon: <Fingerprint />,
              onSelect: async () => {
                await wait(600);
                toast.success("Signed in with your passkey");
              },
            },
            {
              id: "sso",
              label: "company SSO",
              icon: <KeyRound />,
              onSelect: async () => {
                await wait(600);
                throw new Error("Your company hasn't turned on single sign-on yet.");
              },
            },
          ]}
          forgotPasswordHref="/forgot-password"
          registerHref="/register"
          defaultValues={{ identifier: "selam.bekele@example.com" }}
          notice="Demo: the password is tibeb-demo."
        />
      </AuthLayout>
    </LinkProvider>
  );
}
