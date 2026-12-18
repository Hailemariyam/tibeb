import { BarChart } from "@tibeb-ui/charts";

// Ranked, so the reader compares lengths against one baseline.
const branches = [
  { branch: "Merkato", accounts: 1_284 },
  { branch: "Bole Medhanialem", accounts: 1_126 },
  { branch: "Piassa", accounts: 948 },
  { branch: "Hawassa Piassa", accounts: 812 },
  { branch: "Bahir Dar", accounts: 765 },
  { branch: "Adama", accounts: 640 },
  { branch: "Dire Dawa Kezira", accounts: 512 },
];

export default function BarChartBranches() {
  return (
    <BarChart
      className="w-full"
      title="New savings accounts by branch, November"
      data={branches}
      index="branch"
      indexLabel="Branch"
      config={{ accounts: { label: "New accounts" } }}
      orientation="horizontal"
      valueLabels
      height={320}
      locale="en-US"
    />
  );
}
