import { toast } from "@tibeb-ui/feedback";
import { PasswordChangeForm, SessionList, TwoFactorCard } from "@tibeb-ui/pages";
import { useState } from "react";
import { sessions as signedIn, TODAY, wait } from "./kuraz-settings";

export default function SecuritySettingsExample() {
  const [twoFactor, setTwoFactor] = useState(true);
  const [sessions, setSessions] = useState(signedIn);

  return (
    <div className="grid w-full gap-6">
      <PasswordChangeForm
        footerNote="Last changed 4 months ago."
        labels={{
          description:
            "Use a passphrase you don't use anywhere else. In this example the current password is “abol-roast”.",
        }}
        onChangePassword={async ({ currentPassword }) => {
          await wait(800);
          if (currentPassword !== "abol-roast") {
            throw new Error("That's not your current password.");
          }
        }}
      />
      <TwoFactorCard
        enabled={twoFactor}
        method="an authenticator app"
        recoveryCodesLeft={8}
        onEnable={() => {
          // A real app opens its setup flow here: a QR code, then a first code.
          setTwoFactor(true);
          toast.success("Two-step verification is on");
        }}
        onDisable={async () => {
          await wait(600);
          setTwoFactor(false);
        }}
        onRecoveryCodes={() => toast.info("Opens your recovery codes")}
      />
      <SessionList
        sessions={sessions}
        now={TODAY}
        onRevoke={async (session) => {
          await wait(500);
          setSessions((all) => all.filter((entry) => entry.id !== session.id));
        }}
        onRevokeOthers={async () => {
          await wait(700);
          setSessions((all) => all.filter((entry) => entry.current));
        }}
      />
    </div>
  );
}
