import { InlineCode } from "./code-block.js";
import { ScrollRegion } from "./scroll-region.js";

export interface PropDoc {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export function PropsTable({ caption, rows }: { caption: string; rows: PropDoc[] }) {
  return (
    <ScrollRegion label={caption}>
      <table className="w-full min-w-[40rem] border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted text-start">
          <tr>
            <th scope="col" className="px-4 py-2.5 text-start font-medium">
              Prop
            </th>
            <th scope="col" className="px-4 py-2.5 text-start font-medium">
              Type
            </th>
            <th scope="col" className="px-4 py-2.5 text-start font-medium">
              Default
            </th>
            <th scope="col" className="px-4 py-2.5 text-start font-medium">
              Description
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-t align-top">
              <th scope="row" className="px-4 py-3 text-start font-normal whitespace-nowrap">
                <InlineCode>{row.name}</InlineCode>
              </th>
              <td className="px-4 py-3 font-mono text-[13px] text-muted-foreground">{row.type}</td>
              <td className="px-4 py-3 font-mono text-[13px] whitespace-nowrap text-muted-foreground">
                {row.default ?? "—"}
              </td>
              <td className="px-4 py-3">{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}
