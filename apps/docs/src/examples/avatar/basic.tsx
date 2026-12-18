import { Avatar, AvatarFallback, AvatarImage, getInitials } from "@tibeb-ui/ui";

const people = ["Hanna Tesfaye", "Dawit Alemu", "Selam Bekele", "Yonas Girma", "Meron Haile"];
const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export default function AvatarBasic() {
  return (
    <>
      <Avatar size="lg">
        <AvatarImage src="avatar-sample.svg" alt="Liya Kebede" />
        <AvatarFallback>{getInitials("Liya Kebede")}</AvatarFallback>
      </Avatar>
      {people.map((name, index) => (
        <Avatar key={name} size={sizes[index]} title={name}>
          <AvatarFallback>{getInitials(name)}</AvatarFallback>
        </Avatar>
      ))}
      <Avatar shape="square" size="lg" title="Abyssinia Coffee Co.">
        <AvatarFallback lang="am">ቡና</AvatarFallback>
      </Avatar>
    </>
  );
}
