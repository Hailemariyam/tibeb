import { NativeSelect, NativeSelectOption } from "@tibeb-ui/ui";

const sizes = ["sm", "md", "lg"] as const;

export default function NativeSelectSizes() {
  return (
    <div className="flex w-full flex-wrap items-end justify-center gap-3">
      {sizes.map((size) => (
        <NativeSelect
          key={size}
          size={size}
          aria-label={`Period, size ${size}`}
          defaultValue="30"
          className="w-full sm:w-40"
        >
          <NativeSelectOption value="7">Last 7 days</NativeSelectOption>
          <NativeSelectOption value="30">Last 30 days</NativeSelectOption>
          <NativeSelectOption value="90">Last 90 days</NativeSelectOption>
        </NativeSelect>
      ))}
    </div>
  );
}
