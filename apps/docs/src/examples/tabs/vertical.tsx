import { Tabs, TabsContent, TabsList, TabsTrigger } from "@tibeb-ui/navigation";

const sections = [
  { value: "profile", label: "Profile", body: "Business name, logo and contact details." },
  { value: "billing", label: "Billing", body: "Plan, payment methods and invoices." },
  { value: "team", label: "Team", body: "Invite members and manage their roles." },
  { value: "security", label: "Security", body: "Two-factor authentication and sessions." },
];

export default function TabsVertical() {
  return (
    <Tabs orientation="vertical" defaultValue="profile" className="w-full max-w-lg">
      <TabsList aria-label="Settings" className="w-36">
        {sections.map((section) => (
          <TabsTrigger key={section.value} value={section.value}>
            {section.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {sections.map((section) => (
        <TabsContent key={section.value} value={section.value} className="py-2">
          <h3 className="font-medium">{section.label}</h3>
          <p className="text-sm text-muted-foreground">{section.body}</p>
        </TabsContent>
      ))}
    </Tabs>
  );
}
