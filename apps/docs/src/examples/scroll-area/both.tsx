import { ScrollArea } from "@tibeb-ui/ui";
import { useId } from "react";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const branches = [
  "Bole Medhanialem",
  "Kazanchis",
  "Piassa",
  "Sarbet",
  "Megenagna",
  "Arat Kilo",
  "CMC",
  "Lebu",
  "Hawassa Piassa",
  "Adama",
];
// Made-up daily sales in birr, the same on every render.
const sales = (branch: number, day: number) => (((branch * 7 + day * 5) % 9) + 6) * 1150;

export default function ScrollAreaBoth() {
  const captionId = useId();
  return (
    <div className="w-full max-w-xl min-w-0 space-y-3">
      <p id={captionId} className="text-sm font-semibold">
        Abol Coffee sales this week, ETB
      </p>
      <ScrollArea
        type="always"
        orientation="both"
        aria-labelledby={captionId}
        className="h-64 rounded-xl border bg-surface"
      >
        <table className="text-sm tabular-nums">
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky start-0 top-0 z-20 border-e bg-muted px-4 py-2.5 text-start font-medium"
              >
                Branch
              </th>
              {days.map((day) => (
                <th
                  key={day}
                  scope="col"
                  className="sticky top-0 z-10 bg-muted px-4 py-2.5 text-end font-medium"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {branches.map((branch, row) => (
              <tr key={branch} className="border-t">
                <th
                  scope="row"
                  className="sticky start-0 border-e bg-surface px-4 py-2 text-start font-normal whitespace-nowrap"
                >
                  {branch}
                </th>
                {days.map((day, column) => (
                  <td key={day} className="px-4 py-2 text-end text-muted-foreground">
                    {sales(row, column).toLocaleString("en-US")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
    </div>
  );
}
