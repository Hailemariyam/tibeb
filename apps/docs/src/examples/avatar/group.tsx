import { Avatar, AvatarFallback, AvatarGroup, getInitials } from "@tibeb-ui/ui";

const team = [
  { name: "Hanna Tesfaye", tint: "bg-primary-soft text-primary-emphasis" },
  { name: "Dawit Alemu", tint: "bg-info-soft text-info-emphasis" },
  { name: "Selam Bekele", tint: "bg-success-soft text-success-emphasis" },
  { name: "Yonas Girma", tint: "bg-warning-soft text-warning-emphasis" },
  { name: "Meron Haile", tint: "" },
  { name: "Kidus Tadesse", tint: "" },
];
const visible = team.slice(0, 4);

export default function AvatarGroupExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* The sentence beside it names the team, so the picture is hidden from screen readers. */}
      <AvatarGroup aria-hidden="true">
        {visible.map((member) => (
          <Avatar key={member.name} size="sm">
            <AvatarFallback className={member.tint}>{getInitials(member.name)}</AvatarFallback>
          </Avatar>
        ))}
        <Avatar size="sm">
          <AvatarFallback className="text-xs">+{team.length - visible.length}</AvatarFallback>
        </Avatar>
      </AvatarGroup>
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{visible[0]!.name}</span>,{" "}
        <span className="font-medium text-foreground">{visible[1]!.name}</span> and{" "}
        {team.length - 2} others are editing this catalog
      </p>
    </div>
  );
}
