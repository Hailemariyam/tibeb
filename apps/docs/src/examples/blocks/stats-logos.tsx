import { LogoCloud, StatsSection } from "@tibeb-ui/blocks";

export default function StatsAndLogos() {
  return (
    <div className="w-full overflow-hidden rounded-lg border">
      <LogoCloud
        title="Graduates work at"
        logos={[
          { name: "Abay Bank" },
          { name: "Entoto Labs" },
          { name: "Tana Freight" },
          { name: "Gebeya" },
          { name: "Harar Health" },
        ]}
      />
      <StatsSection
        tone="muted"
        title="Results from the 2025 cohort"
        description="Measured six months after graduation, from 212 graduates."
        stats={[
          { value: "87%", label: "Employed in tech", description: "Within six months" },
          { value: "ETB 32K", label: "Median starting salary", description: "Per month" },
          { value: "212", label: "Graduates", description: "From 9 regions" },
          { value: "41%", label: "Women", description: "Up from 28% in 2023" },
        ]}
      />
    </div>
  );
}
