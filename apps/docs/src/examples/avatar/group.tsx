import { Avatar, AvatarFallback, AvatarGroup, getInitials } from "@tibeb-ui/ui";

const team = [
  "Hanna Tesfaye",
  "Dawit Alemu",
  "Selam Bekele",
  "Yonas Girma",
  "Meron Haile",
  "Kidus Tadesse",
];
const visible = team.slice(0, 4);

export default function AvatarGroupExample() {
  return (
    <div className="flex items-center gap-3">
      <AvatarGroup aria-hidden="true">
        {visible.map((name) => (
          <Avatar key={name} size="sm">
            <AvatarFallback>{getInitials(name)}</AvatarFallback>
          </Avatar>
        ))}
        <Avatar size="sm">
          <AvatarFallback>+{team.length - visible.length}</AvatarFallback>
        </Avatar>
      </AvatarGroup>
      <p className="text-sm text-muted-foreground">
        {visible.slice(0, 2).join(", ")} and {team.length - 2} others are working on this project
      </p>
    </div>
  );
}
