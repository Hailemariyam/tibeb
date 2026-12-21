import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageCopyAction,
  MessageResponse,
} from "@tibeb-ui/ai";
import { Avatar, AvatarFallback } from "@tibeb-ui/ui";
import { Coffee, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";

const answer = `Yes. **312 bags** of Guji G1 natural are in the Hawassa warehouse, graded and cleared.

- Moisture: 10.4%, within the 11.5% limit
- Cupping score: **87.5**
- Earliest truck: Thursday morning`;

export default function MessageDemo() {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const toggle = (value: "up" | "down") => setVote((current) => (current === value ? null : value));

  return (
    <div className="grid w-full max-w-2xl gap-6">
      <Message
        from="user"
        avatar={
          <Avatar size="sm">
            <AvatarFallback>HA</AvatarFallback>
          </Avatar>
        }
      >
        <MessageContent>
          Do we still have Guji G1 in Hawassa? The Hamburg buyer wants 300 bags.
        </MessageContent>
      </Message>
      <Message
        from="assistant"
        name="Buna Desk"
        avatar={
          <Avatar size="sm">
            <AvatarFallback className="bg-primary text-primary-foreground">
              <Coffee className="size-4" />
            </AvatarFallback>
          </Avatar>
        }
      >
        <MessageContent>
          <MessageResponse>{answer}</MessageResponse>
        </MessageContent>
        <MessageActions>
          <MessageCopyAction text={answer} />
          <MessageAction label="Retry">
            <RotateCcw />
          </MessageAction>
          <MessageAction label="Good answer" pressed={vote === "up"} onClick={() => toggle("up")}>
            <ThumbsUp />
          </MessageAction>
          <MessageAction
            label="Bad answer"
            pressed={vote === "down"}
            onClick={() => toggle("down")}
          >
            <ThumbsDown />
          </MessageAction>
        </MessageActions>
      </Message>
      <Message from="user">
        <MessageContent lang="am">በጣም ጥሩ! እባክህ ለሐሙስ ጭነቱን አዘጋጅ።</MessageContent>
      </Message>
    </div>
  );
}
