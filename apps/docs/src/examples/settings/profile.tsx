import { FormField } from "@tibeb-ui/forms";
import { AvatarUpload, SettingsCard, SettingsForm } from "@tibeb-ui/pages";
import { Input } from "@tibeb-ui/ui";
import { useEffect, useState } from "react";
import { z } from "zod";
import { profile as savedProfile, wait } from "./kuraz-settings";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  title: z.string().trim().max(60, "Use 60 characters or fewer"),
  email: z.email("Enter an email address like you@example.com"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?[\d ]{9,16})?$/, "Enter a phone number like +251 911 204 412"),
});

export default function ProfileSettingsExample() {
  const [profile, setProfile] = useState(savedProfile);
  const [photo, setPhoto] = useState<string | null>(null);

  // The example keeps the photo in the browser. Free it when it's replaced.
  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo);
  }, [photo]);

  return (
    <div className="grid w-full gap-6">
      <SettingsCard
        title="Photo"
        description="Your teammates and customers see it beside your messages."
      >
        <AvatarUpload
          name={profile.name}
          src={photo}
          onUpload={async (file) => {
            await wait(900);
            setPhoto(URL.createObjectURL(file));
          }}
          onRemove={async () => {
            await wait(400);
            setPhoto(null);
          }}
        />
      </SettingsCard>
      <SettingsForm
        title="Personal details"
        schema={profileSchema}
        values={profile}
        onSave={async (values) => {
          await wait(700);
          setProfile(values);
          return values.email === profile.email
            ? "Profile saved"
            : `Profile saved. Check ${values.email} to confirm the new address.`;
        }}
      >
        {(form) => (
          <div className="grid gap-5 @xl/card:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              label="Full name"
              render={({ field }) => <Input autoComplete="name" {...field} />}
            />
            <FormField
              control={form.control}
              name="title"
              label="Job title"
              render={({ field }) => <Input autoComplete="organization-title" {...field} />}
            />
            <FormField
              control={form.control}
              name="email"
              label="Email"
              description="Used to sign in. A new address needs confirming."
              render={({ field }) => <Input type="email" autoComplete="email" {...field} />}
            />
            <FormField
              control={form.control}
              name="phone"
              label="Phone (optional)"
              render={({ field }) => <Input type="tel" autoComplete="tel" {...field} />}
            />
          </div>
        )}
      </SettingsForm>
    </div>
  );
}
