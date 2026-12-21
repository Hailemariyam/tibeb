import { CodeBlockGroup } from "@tibeb-ui/data-display";

export default function CodeBlockGroupExample() {
  return (
    <CodeBlockGroup
      className="w-full max-w-xl"
      label="Package manager"
      items={[
        { value: "pnpm", label: "pnpm", language: "bash", code: "pnpm add @tibeb-ui/ai" },
        { value: "npm", label: "npm", language: "bash", code: "npm install @tibeb-ui/ai" },
        { value: "yarn", label: "yarn", language: "bash", code: "yarn add @tibeb-ui/ai" },
        { value: "bun", label: "bun", language: "bash", code: "bun add @tibeb-ui/ai" },
      ]}
    />
  );
}
