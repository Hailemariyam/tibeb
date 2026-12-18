import { CareersPage } from "@tibeb-ui/pages";
import { LinkProvider } from "@tibeb-ui/ui";
import { GraduationCap, HeartPulse, Laptop, Plane } from "lucide-react";
import { jobs, PreviewLink } from "./kuraz-content";

const perks = [
  { icon: <HeartPulse />, title: "Health cover", text: "For you and your family, from day one." },
  { icon: <Laptop />, title: "Your setup", text: "A laptop and a home-office budget." },
  { icon: <GraduationCap />, title: "Learning", text: "ETB 60,000 a year for courses and books." },
  { icon: <Plane />, title: "Time off", text: "25 days, plus Ethiopian public holidays." },
];

export default function CareersExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <CareersPage
        jobs={jobs}
        generalApplicationHref="/careers/general-application"
        locale="en-GB"
        labels={{
          title: "Help businesses across Africa get paid",
          description:
            "We're 48 people in Addis Ababa, Nairobi and remote, building the invoicing tool we wished we had.",
        }}
      >
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map((perk) => (
            <li key={perk.title} className="grid content-start gap-2">
              <span
                aria-hidden="true"
                className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary-emphasis [&_svg]:size-5"
              >
                {perk.icon}
              </span>
              <p className="font-semibold">{perk.title}</p>
              <p className="text-sm text-muted-foreground">{perk.text}</p>
            </li>
          ))}
        </ul>
      </CareersPage>
    </LinkProvider>
  );
}
