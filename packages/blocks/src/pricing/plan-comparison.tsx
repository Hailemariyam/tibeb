import { cn } from "@tibeb-ui/utils";
import { Check, Minus } from "lucide-react";
import { Fragment, useId, type ComponentProps, type ReactNode } from "react";
import { Section, SectionHeader, type SectionTone } from "../section/section.js";

/** `true` and `false` show a check or a dash; text shows as written, such as "10 GB". */
export type PlanComparisonValue = boolean | ReactNode;

export interface PlanComparisonRow {
  feature: ReactNode;
  /** A short explanation under the feature name. */
  description?: ReactNode;
  /** The value for each plan, by plan id. A missing plan reads as not included. */
  values: Readonly<Record<string, PlanComparisonValue>>;
}

export interface PlanComparisonGroup {
  title: ReactNode;
  rows: readonly PlanComparisonRow[];
}

export interface PlanComparisonLabels {
  feature: string;
  included: string;
  notIncluded: string;
  /** The scrollable table's name, for keyboard users who scroll it sideways. */
  region: string;
}

export const defaultPlanComparisonLabels: PlanComparisonLabels = {
  feature: "Feature",
  included: "Included",
  notIncluded: "Not included",
  region: "Plan comparison",
};

export interface PlanComparisonProps extends Omit<ComponentProps<"section">, "title"> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  plans: readonly { id: string; name: ReactNode; highlighted?: boolean }[];
  groups: readonly PlanComparisonGroup[];
  tone?: SectionTone;
  labels?: Partial<PlanComparisonLabels>;
}

/**
 * Every feature by plan, in a real table: plans as column headers, features as row headers and
 * groups as header rows, so screen readers announce where each value belongs.
 */
export function PlanComparison({
  eyebrow,
  title,
  description,
  plans,
  groups,
  tone,
  labels: labelsProp,
  ...props
}: PlanComparisonProps) {
  const labels = { ...defaultPlanComparisonLabels, ...labelsProp };
  const titleId = useId();
  return (
    <Section aria-labelledby={titleId} data-slot="plan-comparison" tone={tone} {...props}>
      <div className="grid gap-10">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          description={description}
          titleId={titleId}
        />
        {/* Wide tables scroll sideways; the region can take focus so the keyboard can scroll it. */}
        <div
          role="region"
          aria-label={labels.region}
          // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- focusable scroll region
          tabIndex={0}
          className="relative min-w-0 overflow-x-auto rounded-2xl border bg-surface text-surface-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr className="border-b">
                <th
                  scope="col"
                  className="w-2/5 px-5 py-4 text-start font-medium text-muted-foreground"
                >
                  {labels.feature}
                </th>
                {plans.map((plan) => (
                  <th
                    key={plan.id}
                    scope="col"
                    className={cn(
                      "px-4 py-4 text-center font-heading text-base font-semibold",
                      plan.highlighted && "text-primary-emphasis",
                    )}
                  >
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((group, groupIndex) => (
                <Fragment key={groupIndex}>
                  <tr className="bg-muted/50">
                    <th
                      scope="colgroup"
                      colSpan={plans.length + 1}
                      className="px-5 py-2.5 text-start text-xs font-semibold tracking-wide text-muted-foreground uppercase"
                    >
                      {group.title}
                    </th>
                  </tr>
                  {group.rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-t">
                      <th scope="row" className="px-5 py-3.5 text-start align-top font-normal">
                        <span className="font-medium">{row.feature}</span>
                        {row.description ? (
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {row.description}
                          </span>
                        ) : null}
                      </th>
                      {plans.map((plan) => (
                        <td
                          key={plan.id}
                          className={cn(
                            "px-4 py-3.5 text-center align-top tabular-nums",
                            plan.highlighted && "bg-primary-soft/40",
                          )}
                        >
                          <ComparisonValue value={row.values[plan.id]} labels={labels} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Section>
  );
}

function ComparisonValue({
  value,
  labels,
}: {
  value: PlanComparisonValue | undefined;
  labels: PlanComparisonLabels;
}) {
  if (value === true) {
    return (
      <>
        <Check aria-hidden="true" className="mx-auto size-5 text-primary" />
        <span className="sr-only">{labels.included}</span>
      </>
    );
  }
  if (value === false || value === undefined || value === null) {
    return (
      <>
        <Minus aria-hidden="true" className="mx-auto size-4 text-muted-foreground" />
        <span className="sr-only">{labels.notIncluded}</span>
      </>
    );
  }
  return <>{value}</>;
}
