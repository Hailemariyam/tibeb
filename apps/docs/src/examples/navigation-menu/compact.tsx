import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@tibeb-ui/navigation";

const reports = [
  { title: "Daily cash position", href: "#/components/navigation-menu" },
  { title: "Loan portfolio at risk", href: "#/components/navigation-menu" },
  { title: "Branch performance", href: "#/components/navigation-menu" },
];

export default function NavigationMenuCompact() {
  return (
    <div className="flex min-h-56 w-full items-start justify-center">
      <NavigationMenu aria-label="Back office" viewport={false}>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink
              href="#/components/navigation-menu"
              className={navigationMenuTriggerStyle()}
            >
              Dashboard
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Reports</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-60 gap-0.5">
                {reports.map((report) => (
                  <li key={report.title}>
                    <NavigationMenuLink href={report.href}>{report.title}</NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink
              href="#/components/navigation-menu"
              className={navigationMenuTriggerStyle()}
            >
              Settings
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}
