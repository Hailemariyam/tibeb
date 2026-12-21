import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@tibeb-ui/navigation";
import {
  Building2,
  Car,
  HandCoins,
  House,
  Landmark,
  PiggyBank,
  Smartphone,
  Sprout,
  Wallet,
  type LucideIcon,
} from "lucide-react";

interface Destination {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

const personal: Destination[] = [
  {
    title: "Savings accounts",
    description: "Earn 7% a year with no monthly fee.",
    href: "#/components/navigation-menu",
    icon: PiggyBank,
  },
  {
    title: "Current accounts",
    description: "Cheque books and a free debit card.",
    href: "#/components/navigation-menu",
    icon: Wallet,
  },
  {
    title: "Mobile banking",
    description: "Pay bills and send money with USSD or the app.",
    href: "#/components/navigation-menu",
    icon: Smartphone,
  },
  {
    title: "Diaspora accounts",
    description: "Hold foreign currency and invest from abroad.",
    href: "#/components/navigation-menu",
    icon: Landmark,
  },
];

const loans: Destination[] = [
  {
    title: "SME loans",
    description: "Working capital from ETB 100,000.",
    href: "#/components/navigation-menu",
    icon: Building2,
  },
  {
    title: "Agriculture",
    description: "Seasonal credit timed to the harvest.",
    href: "#/components/navigation-menu",
    icon: Sprout,
  },
  {
    title: "Housing",
    description: "Up to 20 years for a home or condominium.",
    href: "#/components/navigation-menu",
    icon: House,
  },
  {
    title: "Vehicle",
    description: "New and used vehicles, 30% down.",
    href: "#/components/navigation-menu",
    icon: Car,
  },
];

function DestinationLink({ destination }: { destination: Destination }) {
  const Icon = destination.icon;
  return (
    <li>
      <NavigationMenuLink href={destination.href} className="flex-row items-start gap-3 p-3">
        <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <span className="grid gap-0.5">
          <span className="font-medium">{destination.title}</span>
          <span className="text-muted-foreground">{destination.description}</span>
        </span>
      </NavigationMenuLink>
    </li>
  );
}

export default function NavigationMenuBank() {
  return (
    <div className="flex min-h-96 w-full items-start justify-center">
      <NavigationMenu aria-label="Bank sections">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Personal</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[min(36rem,calc(100vw-5rem))] gap-1 sm:grid-cols-2">
                {personal.map((destination) => (
                  <DestinationLink key={destination.title} destination={destination} />
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Loans</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-[min(40rem,calc(100vw-5rem))] gap-2 sm:grid-cols-[1fr_12rem]">
                <ul className="grid gap-1">
                  {loans.map((destination) => (
                    <DestinationLink key={destination.title} destination={destination} />
                  ))}
                </ul>
                <NavigationMenuLink
                  href="#/components/navigation-menu"
                  className="justify-end gap-2 rounded-md bg-linear-to-b from-primary-soft/40 to-primary-soft p-4 text-primary-emphasis hover:to-primary-soft-hover"
                >
                  <HandCoins aria-hidden="true" className="size-6 text-primary-emphasis!" />
                  <span className="font-heading text-base font-semibold">Loan calculator</span>
                  <span className="text-sm">See monthly repayments before you apply.</span>
                </NavigationMenuLink>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink
              href="#/components/navigation-menu"
              className={navigationMenuTriggerStyle()}
              active
            >
              Branches
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink
              href="#/components/navigation-menu"
              className={navigationMenuTriggerStyle()}
            >
              Exchange rates
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuIndicator />
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}
