import { Avatar, AvatarFallback, AvatarImage } from "@tibeb-ui/ui";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export default function AvatarSizes() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end gap-4">
        {sizes.map((size) => (
          <Avatar key={size} size={size}>
            <AvatarImage src="avatar-sample.svg" alt={`Liya Tesfaye, ${size}`} />
            <AvatarFallback>LK</AvatarFallback>
          </Avatar>
        ))}
      </div>
      {/* Square avatars suit organizations and products. */}
      <div className="flex flex-wrap items-end gap-4">
        {sizes.map((size) => (
          <Avatar key={size} size={size} shape="square" title="Abyssinia Coffee Cooperative">
            <AvatarFallback lang="am" className="bg-primary-soft text-primary-emphasis">
              ቡና
            </AvatarFallback>
          </Avatar>
        ))}
      </div>
    </div>
  );
}
