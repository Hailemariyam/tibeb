import { AccessibilityNotes, DocPage, ImportSection, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function AiReasoningPage() {
  return (
    <DocPage
      eyebrow="AI"
      title="Reasoning, tools & sources"
      description="Show the work behind an answer: the model's thoughts, the tools it called with their input and output, and the pages it used."
    >
      <ImportSection
        code={`import { Reasoning, ReasoningContent, ReasoningTrigger, Sources, Tool } from "@tibeb-ui/ai";`}
      />
      <Section
        title="Reasoning"
        description="Opens while the model thinks, then closes a moment later and says how long it took. If the user opens or closes it meanwhile, it stays that way."
      >
        <Example name="ai-reasoning/demo" />
      </Section>
      <Section
        title="Tool calls"
        description="A card per call with a status badge: pending, running, completed or error. The input and output open as JSON code blocks; an error replaces the output."
      >
        <Example name="ai-reasoning/tool" />
      </Section>
      <Section
        title="Sources"
        description="The pages an answer used, collapsed under a count. label changes the text, here also in Amharic."
      >
        <Example name="ai-reasoning/sources" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="Reasoning props"
          rows={[
            {
              name: "streaming",
              type: "boolean",
              default: "false",
              description: "True while thinking: opens the panel, which closes after it ends.",
            },
            {
              name: "duration",
              type: "number",
              description: "Seconds spent thinking. Measured from streaming when left out.",
            },
            {
              name: "open / defaultOpen / onOpenChange",
              type: "boolean",
              description: "Control the panel yourself.",
            },
          ]}
        />
        <PropsTable
          caption="ReasoningTrigger and ReasoningContent props"
          rows={[
            {
              name: "labels",
              type: "{ thinking?; thoughtFor?(seconds); thought? }",
              description: "Texts for the trigger, for example in another language.",
            },
            {
              name: "children (content)",
              type: "ReactNode",
              description: "The thoughts. A string is rendered as Markdown.",
            },
          ]}
        />
        <PropsTable
          caption="Tool props"
          rows={[
            {
              name: "name",
              type: "string",
              description: "The tool's name, such as get_export_prices.",
            },
            {
              name: "title",
              type: "ReactNode",
              description: "A friendlier title; the name shows below it.",
            },
            {
              name: "status",
              type: '"pending" | "running" | "completed" | "error"',
              description: "Shown as a badge with an icon.",
            },
            {
              name: "input / output",
              type: "unknown",
              description: "Shown as JSON; a string output is shown as text.",
            },
            {
              name: "errorText",
              type: "ReactNode",
              description: "Shown instead of the output on error.",
            },
            {
              name: "icon / labels",
              type: "ReactNode · object",
              description: "Replace the wrench icon and the texts.",
            },
          ]}
        />
        <PropsTable
          caption="Sources props"
          rows={[
            {
              name: "sources",
              type: "{ href; title; description? }[]",
              description: "The pages, in order.",
            },
            {
              name: "label",
              type: "(count) => ReactNode",
              default: '"Used 3 sources"',
              description: "The trigger's text.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "Each trigger is a button announced as expanded or collapsed, and its content is linked to it.",
          "The thinking icon pulses only when motion is allowed, and the label never fades, so it keeps its contrast. The panel opens without animation under reduced motion.",
          "Tool status is a badge with an icon and a word, never color alone.",
          "Tool input and output are code blocks; when they are long they scroll in a focusable region named after the tool.",
          "Source links say they open in a new tab, and only http(s) and relative addresses are linked.",
        ]}
      />
    </DocPage>
  );
}
