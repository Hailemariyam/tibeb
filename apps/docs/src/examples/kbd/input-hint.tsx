import { useKeyboardShortcut } from "@tibeb-ui/hooks";
import { InputGroup, InputGroupAddon, InputGroupInput, Kbd } from "@tibeb-ui/ui";
import { Search } from "lucide-react";
import { useRef } from "react";

export default function KbdInputHint() {
  const input = useRef<HTMLInputElement>(null);
  // Plain keys never fire while typing in a field, so "/" still types a slash there.
  useKeyboardShortcut("/", () => input.current?.focus());

  return (
    <div className="grid w-full max-w-sm gap-2">
      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          ref={input}
          type="search"
          aria-label="Search recipes"
          aria-keyshortcuts="/"
          placeholder="Search recipes…"
        />
        <InputGroupAddon align="inline-end">
          <Kbd aria-hidden="true">/</Kbd>
        </InputGroupAddon>
      </InputGroup>
      <p className="text-sm text-muted-foreground">
        Press <Kbd>/</Kbd> anywhere on this page to jump to the search.
      </p>
    </div>
  );
}
