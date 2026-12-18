import { ProfilePage } from "@tibeb-ui/pages";
import { Label, RadioGroup, RadioGroupItem } from "@tibeb-ui/ui";
import { useId, useState } from "react";
import { selam } from "./kuraz-profile";

type State = "loading" | "error";

export default function ProfileStatesExample() {
  const [state, setState] = useState<State>("loading");
  const id = useId();

  return (
    <div className="grid w-full gap-6">
      <RadioGroup
        aria-label="State to show"
        value={state}
        onValueChange={(value) => setState(value as State)}
        className="flex flex-wrap gap-x-6 gap-y-2"
      >
        <div className="flex items-center gap-2">
          <RadioGroupItem id={`${id}-loading`} value="loading" />
          <Label htmlFor={`${id}-loading`}>Loading</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem id={`${id}-error`} value="error" />
          <Label htmlFor={`${id}-error`}>Load error</Label>
        </div>
      </RadioGroup>
      <ProfilePage
        person={selam}
        breadcrumbs={[{ label: "Team", href: "/team" }, { label: "Profile" }]}
        loading={state === "loading"}
        error={
          state === "error"
            ? "This profile couldn't be loaded. Check your connection, then try again."
            : undefined
        }
        onRetry={() => setState("loading")}
      />
    </div>
  );
}
