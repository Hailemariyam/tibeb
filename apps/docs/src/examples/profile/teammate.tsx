import { toast } from "@tibeb-ui/feedback";
import {
  ActivityFeed,
  ContactPanel,
  ProfileAbout,
  ProfileCompleteness,
  ProfilePage,
  RelatedList,
} from "@tibeb-ui/pages";
import {
  Avatar,
  AvatarFallback,
  Button,
  Field,
  FieldLabel,
  Link,
  LinkProvider,
  SegmentedControl,
} from "@tibeb-ui/ui";
import { Link2, MessageSquare, PencilLine, Users } from "lucide-react";
import { useId, useState } from "react";
import { PreviewLink } from "../website/kuraz-content";
import {
  activity as recentActivity,
  bio,
  contact,
  customers,
  earlierActivity,
  NOW,
  selam,
  skills,
  stats,
  teammates,
  wait,
} from "./kuraz-profile";

type Viewer = "teammate" | "self";

export default function ProfileExample() {
  const [viewer, setViewer] = useState<Viewer>("teammate");
  const [activity, setActivity] = useState(recentActivity);
  const own = viewer === "self";
  const worksWithId = useId();

  return (
    <LinkProvider linkComponent={PreviewLink}>
      <div className="grid w-full gap-6">
        <Field className="justify-self-start">
          <FieldLabel>Viewing as</FieldLabel>
          <SegmentedControl<Viewer>
            value={viewer}
            onValueChange={setViewer}
            options={[
              { value: "teammate", label: "A teammate" },
              { value: "self", label: "Selam (own profile)" },
            ]}
          />
        </Field>
        <ProfilePage
          person={selam}
          status={{ label: "Available", tone: "success" }}
          breadcrumbs={[{ label: "Team", href: "/team" }, { label: selam.name }]}
          now={NOW}
          stats={stats}
          actions={
            own ? (
              <Button
                variant="outline"
                startIcon={<PencilLine />}
                onClick={() => toast.info("Opens Settings › Profile")}
              >
                Edit profile
              </Button>
            ) : (
              <Button
                startIcon={<MessageSquare />}
                onClick={() => toast.info("Opens a conversation with Selam")}
              >
                Message
              </Button>
            )
          }
          menuActions={[
            {
              label: "Copy profile link",
              icon: <Link2 aria-hidden="true" />,
              onSelect: () => toast.success("Profile link copied"),
            },
            {
              label: "View in team directory",
              icon: <Users aria-hidden="true" />,
              onSelect: () => toast.info("Opens the team directory"),
            },
          ]}
          tabs={[
            {
              id: "overview",
              label: "Overview",
              content: (
                <ProfileAbout
                  bio={bio}
                  tags={skills}
                  fields={[
                    { label: "Team", value: "Finance" },
                    {
                      label: "Manager",
                      value: <Link href="/team/dawit">Dawit Haile</Link>,
                    },
                    { label: "Languages", value: "Amharic, English, Afaan Oromoo" },
                    { label: "Working hours", value: "Mon–Fri, 08:30–17:30" },
                  ]}
                />
              ),
            },
            {
              id: "activity",
              label: "Activity",
              content: (
                <ActivityFeed
                  items={activity}
                  now={NOW}
                  hasMore={activity.length === recentActivity.length}
                  onLoadMore={async () => {
                    await wait(600);
                    setActivity((items) => [...items, ...earlierActivity]);
                  }}
                />
              ),
            },
            {
              id: "customers",
              label: "Customers",
              count: customers.length,
              content: (
                <RelatedList
                  label="Selam's customers"
                  items={customers}
                  footer={<Link href="/customers?owner=selam">All 38 customers</Link>}
                />
              ),
            },
          ]}
          aside={
            <>
              {own ? (
                <ProfileCompleteness
                  steps={[
                    { id: "photo", label: "Add a photo", done: false, href: "/settings/profile" },
                    { id: "bio", label: "Write a short bio", done: true },
                    { id: "skills", label: "List your skills", done: true },
                    {
                      id: "hours",
                      label: "Set your working hours",
                      done: false,
                      onSelect: () => toast.info("Opens working hours"),
                    },
                  ]}
                />
              ) : null}
              <ContactPanel items={contact} />
              <section aria-labelledby={worksWithId} className="grid gap-3">
                <h2 id={worksWithId} className="font-heading text-base font-semibold">
                  Works with
                </h2>
                <RelatedList
                  label="Teammates"
                  items={teammates.map(({ avatar, ...teammate }) => ({
                    ...teammate,
                    media: (
                      <Avatar size="sm">
                        <AvatarFallback>{avatar}</AvatarFallback>
                      </Avatar>
                    ),
                  }))}
                />
              </section>
            </>
          }
        />
      </div>
    </LinkProvider>
  );
}
