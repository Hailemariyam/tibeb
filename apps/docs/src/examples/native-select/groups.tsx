import {
  Field,
  FieldDescription,
  FieldLabel,
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@tibeb-ui/ui";

const branches = [
  { region: "Addis Ababa", names: ["Bole", "Megenagna", "Piassa"] },
  { region: "Amhara", names: ["Bahir Dar", "Gondar"] },
  { region: "Oromia", names: ["Adama", "Jimma"] },
  { region: "Sidama", names: ["Hawassa", "Yirgalem"] },
];

export default function NativeSelectGroups() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field>
        <FieldLabel>Pickup branch</FieldLabel>
        <NativeSelect name="branch" defaultValue="Hawassa">
          {branches.map((group) => (
            <NativeSelectOptGroup key={group.region} label={group.region}>
              {group.names.map((name) => (
                <NativeSelectOption key={name}>{name}</NativeSelectOption>
              ))}
            </NativeSelectOptGroup>
          ))}
        </NativeSelect>
        <FieldDescription>Grouped by region. Type a letter to jump to a branch.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Language</FieldLabel>
        <NativeSelect name="language" defaultValue="am">
          <NativeSelectOptGroup label="Ethiopian languages">
            <NativeSelectOption value="am" lang="am">
              አማርኛ (Amharic)
            </NativeSelectOption>
            <NativeSelectOption value="om" lang="om">
              Afaan Oromoo
            </NativeSelectOption>
            <NativeSelectOption value="ti" lang="ti">
              ትግርኛ (Tigrinya)
            </NativeSelectOption>
          </NativeSelectOptGroup>
          <NativeSelectOptGroup label="Other">
            <NativeSelectOption value="en">English</NativeSelectOption>
          </NativeSelectOptGroup>
        </NativeSelect>
      </Field>
    </div>
  );
}
