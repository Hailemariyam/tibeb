import { Reasoning, ReasoningContent, ReasoningTrigger, MessageResponse } from "@tibeb-ui/ai";
import { Button } from "@tibeb-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

const thoughts = `The buyer asks whether **Guji G1** or **Sidama G1** is better value this week.

- Guji G1 natural: $7.20/kg, cupping 88
- Sidama G1 washed: $6.85/kg, cupping 87.5

Per cupping point Sidama is cheaper, but the buyer roasts for espresso, where the natural's body matters.`;

const answer =
  "For an espresso blend, **Guji G1** is worth the extra $0.35/kg: its natural process gives the body and sweetness the buyer asked for. For filter, Sidama G1 is the better value.";

export default function ReasoningDemo() {
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);
  const thinking = shown < thoughts.length;

  useEffect(() => {
    let position = 0;
    const timer = setInterval(() => {
      position += 3;
      setShown(Math.min(position, thoughts.length + answer.length));
      if (position >= thoughts.length + answer.length) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [run]);

  return (
    <div className="grid w-full max-w-2xl gap-4">
      <Reasoning key={run} streaming={thinking}>
        <ReasoningTrigger />
        <ReasoningContent>{thoughts.slice(0, shown)}</ReasoningContent>
      </Reasoning>
      {thinking ? null : (
        <MessageResponse>{answer.slice(0, shown - thoughts.length)}</MessageResponse>
      )}
      <Button
        variant="outline"
        size="sm"
        className="justify-self-start"
        startIcon={<RotateCcw aria-hidden="true" />}
        disabled={shown < thoughts.length + answer.length}
        onClick={() => {
          setShown(0);
          setRun((count) => count + 1);
        }}
      >
        Replay
      </Button>
    </div>
  );
}
