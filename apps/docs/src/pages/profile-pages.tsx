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

export function ProfileDocsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Profile page"
      description="A person's profile: cover, photo, name and status, where they are and their local time, a few numbers, tabs for their work and a side column for contact details and teammates."
    >
      <ImportSection
        code={`import {
  ProfilePage,
  ProfileAbout,
  ContactPanel,
  ProfileCompleteness,
  ActivityFeed,
  RelatedList,
} from "@tibeb-ui/pages";`}
      />
      <Section
        title="Example"
        description="Switch between a teammate's view (Message) and Selam's own view (Edit profile, and a checklist to finish her profile). The local time compares Addis Ababa with your clock."
      >
        <Example name="profile/teammate" />
      </Section>
      <Section
        title="States"
        description="On the first load the layout shows placeholders. When loading fails, the breadcrumbs stay so people can go back."
      >
        <Example name="profile/states" />
      </Section>
      <Section title="Connecting your data">
        <Prose>
          <p>
            The page shows what you pass: load the person, then fill <InlineCode>person</InlineCode>
            , <InlineCode>stats</InlineCode> and the tabs. Choose the actions from who is looking:{" "}
            <InlineCode>Message</InlineCode> for others, <InlineCode>Edit profile</InlineCode> and{" "}
            <InlineCode>ProfileCompleteness</InlineCode> for the person themselves. Tabs can follow
            the URL with <InlineCode>tab</InlineCode> and <InlineCode>onTabChange</InlineCode>.
          </p>
          <p>
            Give <InlineCode>timeZone</InlineCode> an IANA name such as{" "}
            <InlineCode>Africa/Addis_Ababa</InlineCode>. The page shows their local time, updated
            every minute, and how far it is from the viewer's clock. An unknown zone leaves the line
            out.
          </p>
        </Prose>
        <CodeBlock
          label="A profile from an API"
          code={`const { data: person, error, refetch } = useQuery({
  queryKey: ["people", id],
  queryFn: () => api.person(id),
});
const isMe = person?.id === session.userId;

<ProfilePage
  person={person ?? { name: "" }}
  loading={!person && !error}
  error={error ? true : undefined}
  onRetry={refetch}
  actions={isMe ? <EditProfileButton /> : <MessageButton person={person} />}
  stats={[{ label: "Invoices sent", value: person?.invoiceCount }]}
  tabs={[
    { id: "overview", label: "Overview", content: <ProfileAbout bio={person?.bio} /> },
    { id: "activity", label: "Activity", content: <ActivityFeed items={activity} /> },
  ]}
  aside={<ContactPanel items={contactMethods(person)} />}
/>`}
        />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="ProfilePage props"
          rows={[
            {
              name: "person",
              type: "ProfilePerson",
              description:
                "{ name, avatarSrc?, headline?, pronouns?, location?, timeZone?, joinedAt? }.",
            },
            {
              name: "status",
              type: "{ label, tone? }",
              description: "A badge beside the name, such as Available or Out of office.",
            },
            {
              name: "cover",
              type: "string | ReactNode",
              description: "An image URL or element for the band. Defaults to theme colors.",
            },
            {
              name: "actions / menuActions",
              type: "ReactNode · DetailMenuAction[]",
              description: "Main buttons, and the rest in a More actions menu.",
            },
            {
              name: "stats",
              type: "ProfileStat[]",
              description: "{ label, value, href? }, under the header.",
            },
            {
              name: "tabs / tab / defaultTab / onTabChange",
              type: "DetailTab[] · string",
              description: "{ id, label, count?, content }. Controlled or not.",
            },
            {
              name: "aside / children",
              type: "ReactNode",
              description:
                "A side column (stacks below on narrow pages), and content above the tabs.",
            },
            {
              name: "loading / error / onRetry",
              type: "boolean · ReactNode · () => void",
              description: "Placeholders, or a message with Try again.",
            },
            {
              name: "now / locale / labels",
              type: "Date · string · object",
              description: "The moment for the local time (defaults to now), and text.",
            },
          ]}
        />
        <PropsTable
          caption="Blocks"
          rows={[
            {
              name: "ProfileAbout",
              type: "bio?, tags?, tagsLabel?, fields?",
              description: "A panel with the bio, tags (named “Skills” by default) and facts.",
            },
            {
              name: "ContactPanel",
              type: "items: ContactMethod[]",
              description:
                "{ id, kind, label, value, href?, copy? }. Email and phone get a copy button.",
            },
            {
              name: "ProfileCompleteness",
              type: "steps: ProfileStep[]",
              description: "{ id, label, done, href?, onSelect? }, with progress.",
            },
            {
              name: "RelatedList media",
              type: "ReactNode",
              description: "An avatar or logo before each row's text, for lists of people.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The name is the page's h1 and names the header region; the cover and photo are decorative.",
          "Stats are a description list: the label is read before the number, though the number shows first.",
          "Each copy button is named after what it copies (“Copy Work email”) and announces “Copied”.",
          "Finished checklist steps are read with “done”; the rest are links or buttons to do them.",
          "The tabs follow the WAI-ARIA tabs pattern: arrow keys move between them.",
        ]}
      />
    </DocPage>
  );
}
