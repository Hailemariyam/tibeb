import { FormField } from "@tibeb-ui/forms";
import { SettingsForm, type SettingsFormApi } from "@tibeb-ui/pages";
import {
  SegmentedControl,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { useState } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";
import { languages, preferences as saved, timeZones, TODAY, wait } from "./kuraz-settings";

const preferencesSchema = z.object({
  language: z.string(),
  timeZone: z.string(),
  calendar: z.enum(["gregory", "ethiopic"]),
  weekStart: z.enum(["monday", "sunday"]),
});

type PreferencesForm = SettingsFormApi<typeof preferencesSchema>;

export default function PreferenceSettingsExample() {
  const [preferences, setPreferences] = useState(saved);

  return (
    <SettingsForm
      className="w-full"
      title="Language and region"
      description="How Kuraz shows dates, times and numbers to you. Invoices use each customer's language."
      schema={preferencesSchema}
      values={preferences}
      onSave={async (values) => {
        await wait(600);
        setPreferences(values);
      }}
    >
      {(form) => (
        <div className="grid gap-5">
          <div className="grid gap-5 @xl/card:grid-cols-2">
            <FormField
              control={form.control}
              name="language"
              label="Language"
              render={({ field: { value, onChange, onBlur, ref, name } }) => (
                <Select value={value} onValueChange={onChange} name={name}>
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
              name="timeZone"
              label="Time zone"
              render={({ field: { value, onChange, onBlur, ref, name } }) => (
                <Select value={value} onValueChange={onChange} name={name}>
                  <SelectTrigger ref={ref} onBlur={onBlur}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeZones.map((zone) => (
                      <SelectItem key={zone.value} value={zone.value}>
                        {zone.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="calendar"
            label="Calendar"
            description="The Ethiopian calendar has 13 months and is about seven years behind."
            render={({ field: { value, onChange, name } }) => (
              <SegmentedControl
                value={value}
                onValueChange={onChange}
                name={name}
                options={[
                  { value: "gregory", label: "Gregorian" },
                  { value: "ethiopic", label: "Ethiopian" },
                ]}
              />
            )}
          />
          <FormField
            control={form.control}
            name="weekStart"
            label="Weeks start on"
            render={({ field: { value, onChange, name } }) => (
              <SegmentedControl
                value={value}
                onValueChange={onChange}
                name={name}
                options={[
                  { value: "monday", label: "Monday" },
                  { value: "sunday", label: "Sunday" },
                ]}
              />
            )}
          />
          <DatePreview form={form} />
        </div>
      )}
    </SettingsForm>
  );
}

/** Shows today's date with the chosen language, calendar and time zone, as the form changes. */
function DatePreview({ form }: { form: PreferencesForm }) {
  const [language, timeZone, calendar] = useWatch({
    control: form.control,
    name: ["language", "timeZone", "calendar"],
  });
  let preview: string;
  try {
    preview = new Intl.DateTimeFormat(`${language}-ET`, {
      calendar,
      timeZone,
      dateStyle: "full",
      timeStyle: "short",
    }).format(TODAY);
  } catch {
    preview = TODAY.toLocaleString();
  }
  return (
    <p className="rounded-lg border bg-muted px-4 py-3 text-sm">
      <span className="text-muted-foreground">Dates will look like: </span>
      <span className="font-medium text-foreground">{preview}</span>
    </p>
  );
}
