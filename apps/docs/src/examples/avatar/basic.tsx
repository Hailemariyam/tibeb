import { Avatar, AvatarFallback, AvatarImage, Badge, getInitials } from "@tibeb-ui/ui";

// Soft theme pairs give fallbacks a color of their own and keep AA contrast in every preset.
const members = [
  {
    name: "Liya Tesfaye",
    email: "liya@shewa-books.example",
    role: "Owner",
    image: "avatar-sample.svg",
    tint: "",
  },
  {
    name: "Dawit Alemu",
    email: "dawit@shewa-books.example",
    role: "Editor",
    tint: "bg-info-soft text-info-emphasis",
  },
  {
    name: "ሰላም ተስፋዬ",
    email: "selam@shewa-books.example",
    role: "Viewer",
    lang: "am",
    tint: "bg-success-soft text-success-emphasis",
  },
];

export default function AvatarBasic() {
  return (
    <ul className="grid w-full max-w-md divide-y rounded-xl border bg-surface">
      {members.map((member) => (
        <li key={member.email} className="flex items-center gap-3 px-4 py-3">
          <Avatar>
            {member.image ? <AvatarImage src={member.image} alt="" /> : null}
            <AvatarFallback lang={member.lang} className={member.tint}>
              {getInitials(member.name)}
            </AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 flex-1">
            <p lang={member.lang} className="truncate text-sm font-medium">
              {member.name}
            </p>
            <p className="truncate text-sm text-muted-foreground">{member.email}</p>
          </div>
          <Badge appearance="outline">{member.role}</Badge>
        </li>
      ))}
    </ul>
  );
}
