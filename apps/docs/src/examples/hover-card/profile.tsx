import { HoverCard, HoverCardContent, HoverCardTrigger } from "@tibeb-ui/overlays";
import { Avatar, AvatarFallback, AvatarImage, Link } from "@tibeb-ui/ui";
import { CalendarDays, MapPin } from "lucide-react";

export default function HoverCardProfile() {
  return (
    <p className="max-w-md text-center text-sm leading-6 text-muted-foreground">
      The Ethiopic typeface in release 2.4 was redrawn for small screens by{" "}
      <HoverCard>
        <HoverCardTrigger asChild>
          {/* A real link: the profile page holds everything the card previews. */}
          <Link href="#/components/hover-card">@mekdes</Link>
        </HoverCardTrigger>
        <HoverCardContent className="w-80">
          <div className="flex items-center gap-3">
            <Avatar size="lg">
              <AvatarImage src="avatar-sample.svg" alt="" />
              <AvatarFallback>MA</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-semibold">Mekdes Alemu</p>
              <p className="text-muted-foreground">@mekdes</p>
            </div>
          </div>
          <p className="mt-3 leading-6">
            Type and interface designer. Drawing Ge'ez letterforms that stay crisp at 12px.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden="true" className="size-3.5" /> Addis Ababa
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" className="size-3.5" /> Joined March 2024
            </span>
          </div>
          <div className="mt-3 flex gap-4 border-t pt-3">
            <p>
              <span className="font-semibold tabular-nums">1,248</span>{" "}
              <span className="text-muted-foreground">followers</span>
            </p>
            <p>
              <span className="font-semibold tabular-nums">312</span>{" "}
              <span className="text-muted-foreground">following</span>
            </p>
          </div>
        </HoverCardContent>
      </HoverCard>
      .
    </p>
  );
}
