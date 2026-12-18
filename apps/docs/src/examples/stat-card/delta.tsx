import { DeltaIndicator, relativeChange } from "@tibeb-ui/data-display";

const branches = [
  { branch: "Bole", now: 1_284_000, before: 1_102_000 },
  { branch: "Piassa", now: 846_500, before: 902_300 },
  { branch: "Merkato", now: 1_910_200, before: 1_910_200 },
];

const late = { now: 0.046, before: 0.061 };

export default function DeltaIndicatorExample() {
  return (
    <div className="grid w-full gap-6">
      <table className="w-full max-w-md text-sm">
        <caption className="pb-2 text-start font-medium">Deposits by branch, vs last month</caption>
        <thead className="text-muted-foreground">
          <tr className="border-b">
            <th scope="col" className="py-2 text-start font-medium">
              Branch
            </th>
            <th scope="col" className="py-2 text-end font-medium">
              Deposits (ETB)
            </th>
            <th scope="col" className="py-2 text-end font-medium">
              Change
            </th>
          </tr>
        </thead>
        <tbody>
          {branches.map((row) => (
            <tr key={row.branch} className="border-b last:border-0">
              <th scope="row" className="py-2 text-start font-medium">
                {row.branch}
              </th>
              <td className="py-2 text-end tabular-nums">{row.now.toLocaleString("en-US")}</td>
              <td className="py-2 text-end">
                <DeltaIndicator
                  size="sm"
                  value={relativeChange(row.now, row.before) ?? 0}
                  locale="en-US"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="flex flex-wrap items-center gap-x-2 text-sm">
        <span>Late repayments: 4.6%</span>
        <DeltaIndicator
          value={late.now - late.before}
          goodDirection="down"
          format={(difference) =>
            `${difference < 0 ? "-" : "+"}${Math.abs(difference * 100).toFixed(1)} pts`
          }
          label="vs last month"
        />
      </p>
    </div>
  );
}
