import { CodeBlock, InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function SettingsDocsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Settings pages"
      description="Settings in sections, plus the blocks they're made of: forms that save and discard, rows that apply at once, password, two-step verification and devices, a notification matrix, theme choices, integrations, billing, a profile photo and a danger zone."
    >
      <ImportSection
        code={`import {
  SettingsPage,
  SettingsForm,
  SettingsCard,
  SettingsRow,
  DangerZone,
  PasswordChangeForm,
  TwoFactorCard,
  SessionList,
  NotificationMatrix,
  ThemeOptionPicker,
  IntegrationList,
  PlanCard,
  UsageList,
  PaymentMethodCard,
  InvoiceHistory,
  AvatarUpload,
} from "@tibeb-ui/pages";`}
      />
      <Section
        title="Example"
        description="Eight sections for a fictional invoicing app. Every save waits a moment, like a real API. Some actions fail on purpose: a wrong current password, or SMS for “New customer added”."
      >
        <Example name="settings/kuraz" />
      </Section>
      <Section title="Sections as routes or state">
        <Prose>
          <p>
            Give each section an <InlineCode>href</InlineCode> and render the current one from your
            router, or leave <InlineCode>href</InlineCode> out and switch with{" "}
            <InlineCode>onSectionChange</InlineCode>. On wide screens the sections are a list beside
            the content; on narrow ones, a row that scrolls above it.
          </p>
        </Prose>
        <CodeBlock
          label="Sections from a router"
          code={`const sections = [
  { id: "general", label: "General", href: "/settings/general", icon: <Building2 /> },
  { id: "security", label: "Security", href: "/settings/security", hint: "Password and devices" },
];

<SettingsPage sections={sections} current={params.section}>
  {params.section === "security" ? <SecuritySettings /> : <GeneralSettings />}
</SettingsPage>`}
        />
      </Section>
      <Section
        title="Forms that save"
        description="SettingsForm takes a Zod schema and the saved values. “Unsaved changes” and Discard appear only while something differs; after a save, the saved values become the new starting point. DangerZone puts each irreversible action behind a confirmation, and can ask people to type a name first."
      >
        <Example name="settings/general" />
        <Prose>
          <p>
            <InlineCode>onSave</InlineCode> receives the parsed values. Resolve to keep them (return
            a message to replace the “Changes saved” toast) or throw an{" "}
            <InlineCode>Error</InlineCode> to show its message above the fields. When{" "}
            <InlineCode>values</InlineCode> change, for example after loading, the form takes them
            unless someone is editing.
          </p>
        </Prose>
        <CodeBlock
          label="Saving to an API"
          code={`const { data } = useQuery({ queryKey: ["business"], queryFn: api.business });
const save = useMutation({ mutationFn: api.updateBusiness });

<SettingsForm
  title="Business details"
  schema={businessSchema}
  values={data ?? emptyBusiness}
  onSave={(values) => save.mutateAsync(values)}
>
  {(form) => <FormField control={form.control} name="name" label="Business name" … />}
</SettingsForm>`}
        />
      </Section>
      <Section
        title="Profile photo"
        description="AvatarUpload checks the type and size before uploading, previews the image while it uploads and shows initials without one."
      >
        <Example name="settings/profile" />
      </Section>
      <Section
        title="Account security"
        description="PasswordChangeForm checks the rules and the confirmation, and clears itself after a change. TwoFactorCard and SessionList ask before turning protection off or signing out other devices."
      >
        <Example name="settings/security" />
      </Section>
      <Section
        title="Notifications"
        description="NotificationMatrix saves each box on its own. The box changes at once; when saving fails it changes back and says why. SettingsRow is for single settings that apply at once, such as switches."
      >
        <Example name="settings/notifications" />
      </Section>
      <Section
        title="Appearance"
        description="SegmentedControl suits two to four choices in a row. ThemeOptionPicker shows color choices as radio cards with a preview strip."
      >
        <Example name="settings/appearance" />
      </Section>
      <Section
        title="Integrations"
        description="With more than six integrations, a search box and a category filter appear. Disconnecting asks first."
      >
        <Example name="settings/integrations" />
      </Section>
      <Section
        title="Billing"
        description="PlanCard, UsageList, PaymentMethodCard and InvoiceHistory show what your billing provider returns. Amounts arrive formatted, so any currency works. Usage bars turn amber at 80% and red at the limit, with the words to match."
      >
        <Example name="settings/billing" />
      </Section>
      <Section
        title="Preferences"
        description="A SettingsForm with selects and segmented controls. The preview follows the form as it changes, including the Ethiopian calendar."
      >
        <Example name="settings/preferences" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="SettingsPage props"
          rows={[
            {
              name: "title / description / breadcrumbs",
              type: "ReactNode · PageCrumb[]",
              default: '"Settings"',
              description: "The page header.",
            },
            {
              name: "sections",
              type: "SettingsSectionLink[]",
              description: "{ id, label, description?, hint?, icon?, href? }.",
            },
            {
              name: "current / onSectionChange",
              type: "string · (id) => void",
              description: "The section shown, and the handler for sections without href.",
            },
            {
              name: "sectionActions",
              type: "ReactNode",
              description: "Beside the section heading, such as a help link.",
            },
            {
              name: "navLabel",
              type: "string",
              default: '"Settings sections"',
              description: "Names the section list for screen readers.",
            },
          ]}
        />
        <PropsTable
          caption="SettingsForm props"
          rows={[
            {
              name: "title / description / titleAs",
              type: "string · ReactNode",
              description: "The card heading, an h3 by default under the section's h2.",
            },
            {
              name: "schema / values",
              type: "ZodObject · values",
              description: "Validation, and the saved values to start from.",
            },
            {
              name: "onSave",
              type: "(values) => Promise<string | void>",
              description: "Saves. Return a toast message, or throw an Error to show it.",
            },
            {
              name: "children",
              type: "(form) => ReactNode",
              description: "The fields. Use FormField with form.control.",
            },
            {
              name: "clearOnSave / footerNote / labels",
              type: "boolean · ReactNode · object",
              description:
                "Empty after saving (for passwords), a note beside the buttons, and text.",
            },
          ]}
        />
        <PropsTable
          caption="Other blocks"
          rows={[
            {
              name: "SettingsCard",
              type: "title, description?, actions?, footer?, tone?",
              description: 'A titled region. tone="destructive" outlines it in red.',
            },
            {
              name: "SettingsRow",
              type: "label, description?, children",
              description: "One setting with its control at the end, named by the label.",
            },
            {
              name: "DangerZone",
              type: "actions: DangerAction[]",
              description:
                "{ id, title, description?, actionLabel, confirmTitle, confirmDescription?, confirmText?, onConfirm }.",
            },
            {
              name: "PasswordChangeForm",
              type: "onChangePassword, passwordRules?, footerNote?",
              description: "Receives { currentPassword, newPassword }. Throw to show an error.",
            },
            {
              name: "TwoFactorCard",
              type: "enabled, method?, recoveryCodesLeft?, onEnable, onDisable, onRecoveryCodes?",
              description: "Turning it off asks first.",
            },
            {
              name: "SessionList",
              type: "sessions, onRevoke?, onRevokeOthers?, now?",
              description: "{ id, device, kind?, location?, lastActive, current? }.",
            },
            {
              name: "NotificationMatrix",
              type: "channels, topics, value / defaultValue, onChange(value, change)",
              description:
                "Topics: { id, label, description?, group?, channels? }. Value: channel ids by topic id.",
            },
            {
              name: "ThemeOptionPicker",
              type: "options, value, onValueChange",
              description: "{ value, label, colors[] }. Name it with aria-label.",
            },
            {
              name: "IntegrationList",
              type: "integrations, onConnect, onDisconnect, onConfigure?, searchable?",
              description: "{ id, name, description, logo?, category?, connected, detail? }.",
            },
            {
              name: "PlanCard / UsageList",
              type: "plan, actions? · items, footer?",
              description:
                "{ name, price, interval?, status?, periodEnd?, features? } · { id, label, used, limit?, format? }.",
            },
            {
              name: "PaymentMethodCard / InvoiceHistory",
              type: "method, onUpdate · invoices",
              description:
                "{ kind, label, detail? } or null · { id, number, date, amount, status, href? }.",
            },
            {
              name: "AvatarUpload",
              type: "name, src?, onUpload(file), onRemove?, accept?, maxSize?",
              description: "Defaults to PNG, JPG and WebP up to 5 MB.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          'The section list is a navigation landmark; the current section has aria-current="page" and the content is a region named by its h2.',
          "Each card is a region named by its title. Form errors are listed in a summary and each field links to its message.",
          "Discard moves focus to Save, since Discard disappears. Removing a photo, signing out a device or disconnecting an integration moves focus to a nearby element instead of losing it.",
          "Notification boxes are named “Email: Invoice paid”, and each change is announced. A box that can't be used reads “Not available”.",
          "Usage bars are named by their label and show the amount as text; “Almost at the limit” is written, not only colored.",
          "Typing a name to confirm uses a labelled text box; a mismatch is announced and keeps focus in the box.",
        ]}
      />
    </DocPage>
  );
}
