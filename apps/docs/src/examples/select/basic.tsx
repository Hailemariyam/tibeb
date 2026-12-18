import {
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";

export default function SelectExample() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Label htmlFor="warehouse">Ship from</Label>
      <Select name="warehouse" defaultValue="bole">
        <SelectTrigger id="warehouse">
          <SelectValue placeholder="Choose a warehouse" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Addis Ababa</SelectLabel>
            <SelectItem value="bole">Bole distribution center</SelectItem>
            <SelectItem value="kality">Kality warehouse</SelectItem>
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
    </div>
  );
}
