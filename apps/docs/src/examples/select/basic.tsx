import {
  Field,
  FieldDescription,
  FieldLabel,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { Warehouse } from "lucide-react";

export default function SelectExample() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Ship from</FieldLabel>
      <Select name="warehouse" defaultValue="bole">
        <SelectTrigger>
          <Warehouse aria-hidden="true" className="text-muted-foreground" />
          <SelectValue placeholder="Choose a warehouse" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Addis Ababa</SelectLabel>
            <SelectItem value="bole">Bole distribution center</SelectItem>
            <SelectItem value="kality">Kality warehouse</SelectItem>
            <SelectItem value="megenagna">Megenagna depot</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Regional</SelectLabel>
            <SelectItem value="adama">Adama</SelectItem>
            <SelectItem value="hawassa">Hawassa</SelectItem>
            <SelectItem value="bahir-dar" disabled>
              Bahir Dar (opens in March)
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <FieldDescription>Orders placed before 2 PM leave the same day.</FieldDescription>
    </Field>
  );
}
