import { Combobox, type ComboboxOption } from "@tibeb-ui/forms";
import {
  Avatar,
  AvatarFallback,
  Field,
  FieldDescription,
  FieldLabel,
  getInitials,
} from "@tibeb-ui/ui";
import { useState } from "react";

const tints = [
  "bg-primary-soft text-primary-emphasis",
  "bg-success-soft text-success-emphasis",
  "bg-warning-soft text-warning-emphasis",
  "bg-info-soft text-info-emphasis",
  "bg-accent-soft text-accent-emphasis",
];

const team = [
  { id: "hana", name: "Hana Tesfaye", role: "Finance lead", group: "Finance" },
  { id: "dawit", name: "Dawit Alemu", role: "Accounts payable", group: "Finance" },
  { id: "meron", name: "Meron Haile", role: "Accounts receivable", group: "Finance" },
  { id: "yonas", name: "Yonas Bekele", role: "Branch manager, Bole", group: "Branches" },
  { id: "selam", name: "Selamawit Girma", role: "Branch manager, Hawassa", group: "Branches" },
  {
    id: "abel",
    name: "Abel Tadesse",
    role: "On leave until Ginbot",
    group: "Branches",
    away: true,
  },
];

const people: ComboboxOption[] = team.map((person, index) => ({
  value: person.id,
  label: person.name,
  description: person.role,
  group: person.group,
  disabled: person.away,
  icon: (
    <Avatar size="xs">
      <AvatarFallback className={tints[index % tints.length]}>
        {getInitials(person.name)}
      </AvatarFallback>
    </Avatar>
  ),
}));

export default function ComboboxAssignee() {
  const [assignee, setAssignee] = useState<string | null>("meron");

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Approver</FieldLabel>
      <Combobox
        options={people}
        value={assignee}
        onValueChange={setAssignee}
        placeholder="Assign an approver"
        searchPlaceholder="Search people or roles…"
        searchLabel="Search people"
        emptyText="Nobody matches. Try a first name or a role."
      />
      <FieldDescription>Invoice INV-2041 · ETB 18,400.00 waits for this person.</FieldDescription>
    </Field>
  );
}
