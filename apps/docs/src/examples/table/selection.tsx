import {
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@tibeb-ui/ui";
import { useState } from "react";

const branches = [
  { id: "bole", name: "Bole", manager: "Hanna Tesfaye", orders: 1284 },
  { id: "piassa", name: "Piassa", manager: "Yonas Girma", orders: 963 },
  { id: "hawassa", name: "Hawassa", manager: "Selam Bekele", orders: 742 },
  { id: "adama", name: "Adama", manager: "Dawit Alemu", orders: 518 },
];
const count = new Intl.NumberFormat("en-ET");

export default function TableSelection() {
  const [selected, setSelected] = useState(() => new Set(["piassa"]));
  const all = selected.size === branches.length;

  const toggle = (id: string, on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <div className="grid w-full gap-3">
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {selected.size} of {branches.length} branches selected
      </p>
      <Table aria-label="Branches" containerClassName="rounded-xl border bg-surface">
        <TableHeader>
          <TableRow>
            <TableHead className="ps-4">
              <Checkbox
                aria-label="Select all branches"
                checked={all ? true : selected.size > 0 ? "indeterminate" : false}
                onCheckedChange={(on) =>
                  setSelected(on === true ? new Set(branches.map((b) => b.id)) : new Set())
                }
              />
            </TableHead>
            <TableHead>Branch</TableHead>
            <TableHead>Manager</TableHead>
            <TableHead numeric>Orders this month</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {branches.map((branch) => {
            const isSelected = selected.has(branch.id);
            return (
              <TableRow key={branch.id} data-state={isSelected ? "selected" : undefined}>
                <TableCell className="ps-4">
                  <Checkbox
                    aria-label={`Select ${branch.name}`}
                    checked={isSelected}
                    onCheckedChange={(on) => toggle(branch.id, on === true)}
                  />
                </TableCell>
                <TableCell className="font-medium">{branch.name}</TableCell>
                <TableCell>{branch.manager}</TableCell>
                <TableCell numeric>{count.format(branch.orders)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
