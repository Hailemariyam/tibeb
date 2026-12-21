import { CodeBlock } from "@tibeb-ui/data-display";

export default function CodeBlockLanguages() {
  return (
    <div className="grid w-full max-w-2xl gap-4">
      <CodeBlock
        language="bash"
        code={`# Start the docs locally\npnpm --filter docs dev --port 5199`}
      />
      <CodeBlock
        language="html"
        code={`<p lang="am">ቡና ዝግጁ ነው።</p>\n<button type="submit" class="btn">Order</button>`}
      />
      <CodeBlock
        language="css"
        code={`:root {\n  --sh-keyword: oklch(0.55 0.2 25);\n  --sh-string: oklch(0.4 0.12 250);\n}`}
      />
    </div>
  );
}
