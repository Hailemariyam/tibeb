import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  getInitials,
  IconButton,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@tibeb-ui/ui";
import { Ellipsis, Mail } from "lucide-react";

const team = [
  {
    name: "Liya Tesfaye",
    email: "liya@selam-coffee.example",
    role: "Owner",
    image: "avatar-sample.svg",
  },
  { name: "Dawit Alemu", email: "dawit@selam-coffee.example", role: "Editor" },
  { name: "Meron Haile", email: "meron@selam-coffee.example", role: "Invited" },
];

export default function ItemPeople() {
  return (
    <ItemGroup aria-label="Team members" className="w-full max-w-lg gap-2">
      {team.map((person) => (
        <Item key={person.email} variant="outline" size="sm">
          <ItemMedia>
            <Avatar size="sm">
              {person.image ? <AvatarImage src={person.image} alt="" /> : null}
              <AvatarFallback>{getInitials(person.name)}</AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>
              {person.name}
              {person.role === "Owner" ? <Badge size="sm">Owner</Badge> : null}
            </ItemTitle>
            <ItemDescription className="line-clamp-1 break-all">{person.email}</ItemDescription>
          </ItemContent>
          <ItemActions>
            {person.role === "Invited" ? (
              <Button size="sm" variant="secondary" startIcon={<Mail aria-hidden="true" />}>
                Resend invite
              </Button>
            ) : (
              <IconButton label={`More actions for ${person.name}`} size="sm">
                <Ellipsis aria-hidden="true" />
              </IconButton>
            )}
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}
