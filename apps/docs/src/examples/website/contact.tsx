import { toast } from "@tibeb-ui/feedback";
import { ContactPage } from "@tibeb-ui/pages";
import { LinkProvider } from "@tibeb-ui/ui";
import { Headset, Mail, Newspaper } from "lucide-react";
import { PreviewLink, wait } from "./kuraz-content";

export default function ContactExample() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <ContactPage
        collectCompany
        collectPhone
        privacyHref="/legal/privacy"
        topics={[
          { value: "sales", label: "Sales and pricing" },
          { value: "support", label: "Help with my account" },
          { value: "partnership", label: "Partnerships" },
          { value: "press", label: "Press" },
        ]}
        onSubmit={async (values) => {
          await wait(900);
          // Your API call goes here. Throwing shows the message above the form.
          if (values.email.endsWith("@blocked.example")) {
            throw new Error("We couldn't send this message. Email hello@example.com instead.");
          }
          toast.success("Message sent", { description: `Topic: ${values.topic}` });
        }}
        channels={[
          {
            icon: <Mail />,
            title: "Sales",
            description: "Plans, pricing and demos.",
            value: "sales@example.com",
            href: "mailto:sales@example.com",
          },
          {
            icon: <Headset />,
            title: "Support",
            description: "Every day, 8:00–20:00 East Africa Time.",
            value: "+251 11 555 0100",
            href: "tel:+251115550100",
          },
          {
            icon: <Newspaper />,
            title: "Press",
            description: "Interviews and the press kit.",
            value: "press@example.com",
            href: "mailto:press@example.com",
          },
        ]}
        offices={[
          {
            name: "Addis Ababa",
            address: ["Bole Road, Mega Building, 4th floor", "Addis Ababa, Ethiopia"],
            hours: "Monday to Friday, 8:30–17:30",
            phone: "+251 11 555 0100",
            mapHref: "https://maps.example.com/kuraz-addis",
          },
          {
            name: "Nairobi",
            address: ["Ngong Road, Kilimani", "Nairobi, Kenya"],
            hours: "Monday to Friday, 9:00–17:00",
            email: "nairobi@example.com",
            mapHref: "https://maps.example.com/kuraz-nairobi",
          },
        ]}
      />
    </LinkProvider>
  );
}
