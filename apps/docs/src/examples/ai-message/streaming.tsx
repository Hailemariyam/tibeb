import { Loader, Message, MessageContent, MessageResponse } from "@tibeb-ui/ai";
import { Button } from "@tibeb-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

const reply = `To convert a price to birr, multiply by **today's rate**:

\`\`\`ts
export function toBirr(usdPerKg: number, birrPerDollar: number) {
  return Math.round(usdPerKg * birrPerDollar);
}
\`\`\`

At 154.2 birr per dollar, $6.85/kg is about **1,056 birr/kg**.`;

export default function ResponseStreaming() {
  const [length, setLength] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    let position = 0;
    const timer = setInterval(() => {
      position = Math.min(reply.length, position + 4);
      setLength(position);
      if (position === reply.length) clearInterval(timer);
    }, 50);
    return () => clearInterval(timer);
  }, [run]);

  const text = reply.slice(0, length);
  return (
    <div className="grid w-full max-w-2xl gap-4">
      <Message from="assistant" name="Buna Desk">
        <MessageContent>
          {text ? <MessageResponse>{text}</MessageResponse> : <Loader />}
        </MessageContent>
      </Message>
      <Button
        variant="outline"
        size="sm"
        className="justify-self-start"
        startIcon={<RotateCcw aria-hidden="true" />}
        disabled={length < reply.length}
        onClick={() => {
          setLength(0);
          setRun((count) => count + 1);
        }}
      >
        Replay
      </Button>
    </div>
  );
}
