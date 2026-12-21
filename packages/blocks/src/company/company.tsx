import { getInitials, Link } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Section, SectionHeader, type SectionTone } from "../section/section.js";

export interface TeamMemberLink {
  /** The network or page, such as "Profile" or "Writing". Read with the person's name. */
  label: string;
  href: string;
  icon: ReactNode;
}

export interface TeamMember {
  name: string;
  role: string;
  /** A photo URL. Without one, the person's initials are shown. */
  photoSrc?: string;
  bio?: ReactNode;
  links?: readonly TeamMemberLink[];
}

export interface TeamSectionProps extends Omit<ComponentProps<"section">, "title"> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  members: readonly TeamMember[];
  /** Columns at full width. */
  columns?: 3 | 4;
  tone?: SectionTone;
}

/** The people behind the company: photo or initials, name, role, a line about them and links. */
export function TeamSection({
  eyebrow,
  title,
  description,
  members,
  columns = 4,
  tone,
  ...props
}: TeamSectionProps) {
  const titleId = useId();
  return (
    <Section aria-labelledby={titleId} data-slot="team-section" tone={tone} {...props}>
      <div className="grid gap-12 @3xl/section:gap-16">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          description={description}
          titleId={titleId}
        />
        <ul
          className={cn(
            "grid grid-cols-2 gap-x-6 gap-y-10",
            columns === 3 ? "@3xl/section:grid-cols-3" : "@3xl/section:grid-cols-4",
          )}
        >
          {members.map((member) => (
            <li key={member.name} className="grid content-start gap-3">
              {member.photoSrc ? (
                <img
                  src={member.photoSrc}
                  alt=""
                  loading="lazy"
                  className="aspect-square w-full rounded-2xl bg-muted object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="grid aspect-square w-full place-items-center rounded-2xl bg-primary-soft font-heading text-3xl font-semibold text-primary-emphasis @3xl/section:text-4xl"
                >
                  {getInitials(member.name)}
                </div>
              )}
              <div className="grid gap-0.5">
                <h3 className="font-semibold">{member.name}</h3>
                <p className="text-sm text-muted-foreground">{member.role}</p>
              </div>
              {member.bio ? (
                <p className="text-sm text-pretty text-muted-foreground">{member.bio}</p>
              ) : null}
              {member.links && member.links.length > 0 ? (
                <ul className="-ms-2 flex gap-1">
                  {member.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        unstyled
                        href={link.href}
                        className="grid size-9 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring [&_svg]:size-4"
                      >
                        <span aria-hidden="true" className="contents">
                          {link.icon}
                        </span>
                        <span className="sr-only">{`${member.name}: ${link.label}`}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export interface Milestone {
  /** When, as shown: "2019", "March 2024". */
  date: string;
  title: ReactNode;
  description?: ReactNode;
}

export interface MilestonesSectionProps extends Omit<ComponentProps<"section">, "title"> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** In order, oldest first. */
  milestones: readonly Milestone[];
  tone?: SectionTone;
}

/** A company's history as an ordered timeline of dated milestones. */
export function MilestonesSection({
  eyebrow,
  title,
  description,
  milestones,
  tone,
  ...props
}: MilestonesSectionProps) {
  const titleId = useId();
  return (
    <Section
      aria-labelledby={titleId}
      data-slot="milestones-section"
      tone={tone}
      width="narrow"
      {...props}
    >
      <div className="grid gap-12">
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          description={description}
          titleId={titleId}
        />
        <ol className="grid">
          {milestones.map((milestone, index) => (
            <li
              key={index}
              className="group/milestone relative grid gap-1 ps-8 pb-10 last:pb-0 @xl/section:grid-cols-[7rem_minmax(0,1fr)] @xl/section:gap-x-8 @xl/section:ps-0"
            >
              {/* The line and dot sit on the start edge, or between date and text when wide. */}
              <span
                aria-hidden="true"
                className="absolute start-[0.3125rem] top-2 bottom-0 w-px bg-border group-last/milestone:hidden @xl/section:start-[calc(7rem+1rem-0.5px)]"
              />
              <span
                aria-hidden="true"
                className="absolute start-0 top-1.5 size-2.75 rounded-full border-2 border-primary bg-background @xl/section:start-[calc(7rem+1rem-0.34375rem)]"
              />
              <p className="text-sm font-semibold text-primary-emphasis @xl/section:pt-0.5 @xl/section:text-end">
                {milestone.date}
              </p>
              <div className="grid gap-1">
                <h3 className="font-heading text-lg font-semibold text-balance">
                  {milestone.title}
                </h3>
                {milestone.description ? (
                  <p className="text-sm text-pretty text-muted-foreground">
                    {milestone.description}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
