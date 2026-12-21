import {
  Conversation,
  ConversationEmpty,
  Loader,
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageCopyAction,
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
  MessageResponse,
  Sources,
  Suggestion,
  Suggestions,
  Tool,
  type PromptInputStatus,
  type SourceItem,
} from "@tibeb-ui/ai";
import { Avatar, AvatarFallback } from "@tibeb-ui/ui";
import { Coffee, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { Fragment, useRef, useState } from "react";
import { askCoffeeDesk, type DeskEvent } from "./coffee-desk";

type ToolCall = Omit<Extract<DeskEvent, { type: "tool" }>, "type">;
interface Turn {
  id: number;
  question: string;
  reasoning: string;
  thinking: boolean;
  tool?: ToolCall;
  answer: string;
  sources: SourceItem[];
  done: boolean;
  vote?: "up" | "down" | undefined;
}

const suggestions = [
  "What's today's price for Sidama G1?",
  "Which lots can ship to Djibouti this week?",
  "Export this week's lots as JSON",
];
const ethiopic = /[\u1200-\u137f]/;
const deskAvatar = (
  <Avatar size="sm">
    <AvatarFallback className="bg-primary text-primary-foreground">
      <Coffee className="size-4" />
    </AvatarFallback>
  </Avatar>
);

export default function ChatDemo() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [status, setStatus] = useState<PromptInputStatus>("ready");
  const controller = useRef<AbortController | null>(null);
  const nextId = useRef(0);

  const vote = (id: number, value: "up" | "down") =>
    setTurns((all) =>
      all.map((turn) =>
        turn.id === id ? { ...turn, vote: turn.vote === value ? undefined : value } : turn,
      ),
    );

  async function ask(question: string) {
    const id = nextId.current++;
    const update = (change: (turn: Turn) => Partial<Turn>) =>
      setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...change(turn) } : turn)));
    setTurns((all) => [
      ...all,
      { id, question, reasoning: "", thinking: true, answer: "", sources: [], done: false },
    ]);
    setStatus("submitted");
    controller.current = new AbortController();
    try {
      for await (const event of askCoffeeDesk(question, controller.current.signal)) {
        setStatus("streaming");
        if (event.type === "reasoning")
          update((turn) => ({ reasoning: turn.reasoning + event.delta }));
        if (event.type === "reasoning-end") update(() => ({ thinking: false }));
        if (event.type === "tool") update(() => ({ tool: event }));
        if (event.type === "text") update((turn) => ({ answer: turn.answer + event.delta }));
        if (event.type === "sources") update(() => ({ sources: event.sources }));
      }
    } catch {
      // Stopped by the user: keep what has arrived.
    } finally {
      update(() => ({ thinking: false, done: true }));
      setStatus("ready");
    }
  }

  return (
    <div className="flex h-[38rem] w-full max-w-3xl flex-col overflow-hidden rounded-xl border bg-surface shadow-xs">
      <header className="flex items-center gap-3 border-b px-4 py-3">
        {deskAvatar}
        <div className="min-w-0">
          <p className="text-sm font-medium">Buna Desk</p>
          <p className="truncate text-xs text-muted-foreground">
            Export assistant · Yirga Highlands Coffee
          </p>
        </div>
      </header>
      <Conversation aria-label="Chat with Buna Desk" busy={status !== "ready"} className="flex-1">
        {turns.length === 0 ? (
          <ConversationEmpty
            icon={<Coffee />}
            title="Selam! How can I help with your exports?"
            description="Ask about prices, lots in the warehouse or shipping dates."
          >
            <Suggestions wrap className="justify-center">
              {[...suggestions, "የዛሬው የቡና ዋጋ ስንት ነው?"].map((text) => (
                <Suggestion
                  key={text}
                  suggestion={text}
                  lang={ethiopic.test(text) ? "am" : undefined}
                  onSelect={ask}
                />
              ))}
            </Suggestions>
          </ConversationEmpty>
        ) : (
          turns.map((turn) => (
            <Fragment key={turn.id}>
              <Message from="user">
                <MessageContent lang={ethiopic.test(turn.question) ? "am" : undefined}>
                  {turn.question}
                </MessageContent>
              </Message>
              <Message from="assistant" name="Buna Desk" avatar={deskAvatar}>
                <MessageContent>
                  {turn.reasoning ? (
                    <Reasoning streaming={turn.thinking}>
                      <ReasoningTrigger />
                      <ReasoningContent>{turn.reasoning}</ReasoningContent>
                    </Reasoning>
                  ) : (
                    <Loader label="Buna Desk is thinking" />
                  )}
                  {turn.tool ? <Tool {...turn.tool} /> : null}
                  {turn.answer ? <MessageResponse>{turn.answer}</MessageResponse> : null}
                  <Sources sources={turn.sources} />
                </MessageContent>
                {turn.done && turn.answer ? (
                  <MessageActions>
                    <MessageCopyAction text={turn.answer} />
                    <MessageAction label="Ask again" onClick={() => void ask(turn.question)}>
                      <RotateCcw />
                    </MessageAction>
                    <MessageAction
                      label="Good answer"
                      pressed={turn.vote === "up"}
                      onClick={() => vote(turn.id, "up")}
                    >
                      <ThumbsUp />
                    </MessageAction>
                    <MessageAction
                      label="Bad answer"
                      pressed={turn.vote === "down"}
                      onClick={() => vote(turn.id, "down")}
                    >
                      <ThumbsDown />
                    </MessageAction>
                  </MessageActions>
                ) : null}
              </Message>
            </Fragment>
          ))
        )}
      </Conversation>
      <div className="border-t p-3">
        <PromptInput
          status={status}
          onStop={() => controller.current?.abort()}
          onSubmit={({ text }) => void ask(text.trim())}
        >
          <PromptInputTextarea placeholder="Ask about prices, lots or shipping…" />
          <PromptInputToolbar>
            <p className="px-1.5 text-xs text-muted-foreground">Answers use demo data.</p>
            <PromptInputSubmit />
          </PromptInputToolbar>
        </PromptInput>
      </div>
    </div>
  );
}
