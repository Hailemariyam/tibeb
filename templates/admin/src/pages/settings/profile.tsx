import { toast } from "@tibeb-ui/feedback";
import { Form, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  getInitials,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Camera, ShieldCheck, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { z } from "zod";
import { date, dateTime } from "../../lib/format.js";
import { useAdminStore } from "../../state/store.js";
import { Eyebrow, SaveStatus, SettingsCard, wait } from "./shared.js";

const BIO_LIMIT = 280;

const languages = [
  { value: "en", label: "English" },
  { value: "am", label: "አማርኛ (Amharic)" },
  { value: "om", label: "Afaan Oromoo" },
] as const;

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.email("Enter an email like hana@aksumatelier.example"),
  title: z.string().trim().max(60, "Keep the title under 60 characters"),
  bio: z.string().max(BIO_LIMIT, `Keep the bio under ${String(BIO_LIMIT)} characters`),
  language: z.enum(["en", "am", "om"], "Choose a language"),
});

/** Your name, photo and language: how the team sees you. */
export function ProfileSettings() {
  const { me, saveMember } = useAdminStore();
  const fileId = useId();
  const [photo, setPhoto] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const form = useZodForm(schema, {
    defaultValues: {
      name: me.name,
      email: me.email,
      title: "Founder & creative director",
      bio: "Third-generation weaver. I look after the collections, the boutiques and every VIP order personally.",
      language: "en",
    },
  });
  const bio = form.watch("bio");
  const name = form.watch("name");
  // The atelier opened on Meskel, 2019.
  const joined = "2019-09-27T09:00:00Z";

  function choosePhoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("That file isn't an image", { description: "Choose a JPG, PNG or WebP photo." });
      return;
    }
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(URL.createObjectURL(file));
  }

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl border bg-linear-to-br from-primary-soft via-surface to-accent-soft p-6">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar size="xl" className="size-20 ring-4 ring-surface shadow-md">
            {photo ? <AvatarImage src={photo} alt="" /> : null}
            <AvatarFallback
              aria-hidden="true"
              data-initials={getInitials(name || me.name)}
              className="bg-primary text-xl text-primary-foreground before:content-[attr(data-initials)]"
            />
          </Avatar>
          <div className="grid min-w-0 flex-1 gap-1">
            <Eyebrow>{me.role}</Eyebrow>
            <p className="font-heading text-2xl font-semibold tracking-tight">{name || me.name}</p>
            <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {me.location}
              <span aria-hidden="true">·</span>
              With the atelier since {date(joined)}
              {me.twoFactor ? (
                <Badge tone="success" appearance="soft" className="gap-1">
                  <ShieldCheck aria-hidden="true" className="size-3" />
                  2FA on
                </Badge>
              ) : null}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label
              htmlFor={fileId}
              className={cn(
                "inline-flex h-control-sm cursor-pointer items-center gap-1.5 rounded-md border border-input bg-surface px-3 text-sm font-medium shadow-xs hover:bg-muted",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
              )}
            >
              <Camera aria-hidden="true" className="size-4" />
              {photo ? "Change photo" : "Upload photo"}
              <input
                id={fileId}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  choosePhoto(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
            {photo ? (
              <Button
                variant="ghost"
                size="sm"
                startIcon={<Trash2 />}
                onClick={() => {
                  URL.revokeObjectURL(photo);
                  setPhoto(null);
                }}
              >
                Remove
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <Form
        form={form}
        aria-label="Profile"
        onSubmit={async (values) => {
          await wait();
          saveMember({ ...me, name: values.name, email: values.email });
          form.reset(values);
          setSaved(`Profile saved at ${dateTime(new Date())}.`);
          toast.success("Profile saved");
        }}
      >
        <SettingsCard
          title="Personal details"
          description="Your name and email appear in the activity feed and on staff notes."
          footer={
            <>
              <SaveStatus message={form.formState.isDirty ? null : saved} className="me-auto" />
              <FormSubmit>Save profile</FormSubmit>
            </>
          }
        >
          <div className="grid gap-5 @2xl/page:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              label="Full name"
              required
              render={({ field }) => <Input autoComplete="name" {...field} />}
            />
            <FormField
              control={form.control}
              name="email"
              label="Work email"
              required
              render={({ field }) => <Input type="email" autoComplete="email" {...field} />}
            />
            <FormField
              control={form.control}
              name="title"
              label="Title"
              render={({ field }) => <Input autoComplete="organization-title" {...field} />}
            />
            <FormField
              control={form.control}
              name="language"
              label="Language"
              description="For the admin's menus and emails to you."
              render={({ field: { value, onChange, onBlur, ref, name: fieldName } }) => (
                <Select value={value} onValueChange={onChange} name={fieldName}>
                  <SelectTrigger ref={ref} onBlur={onBlur}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((language) => (
                      <SelectItem key={language.value} value={language.value}>
                        {language.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FormField
              control={form.control}
              name="bio"
              label="Bio"
              className="@2xl/page:col-span-2"
              description={`${String(bio.length)} of ${String(BIO_LIMIT)} characters`}
              render={({ field }) => <Textarea rows={3} {...field} />}
            />
          </div>
        </SettingsCard>
      </Form>
    </>
  );
}
