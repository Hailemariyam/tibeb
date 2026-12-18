import { toast } from "@tibeb-ui/feedback";
import {
  ActivityFeed,
  AttachmentList,
  DetailPage,
  DetailPanel,
  RelatedList,
  type ActivityItem,
  type Attachment,
} from "@tibeb-ui/pages";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  getInitials,
  Link,
  LinkProvider,
} from "@tibeb-ui/ui";
import { Archive, CircleCheck, FilePlus2, Mail, Pencil, Send } from "lucide-react";
import { useState } from "react";
import { PreviewLink, wait } from "../website/kuraz-content";
import { customers, money, StatusBadge } from "./kuraz-customers";

const customer = customers[0]!;

const invoices = [
  { id: "INV-1088", amount: 12_400, due: "28 Dec 2026", status: "open" },
  { id: "INV-1071", amount: 9_600, due: "28 Nov 2026", status: "paid" },
  { id: "INV-1052", amount: 15_250, due: "28 Oct 2026", status: "paid" },
  { id: "INV-1040", amount: 8_900, due: "28 Sep 2026", status: "paid" },
] as const;

const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute);

const recentActivity: ActivityItem[] = [
  {
    id: "a1",
    title: "Selam Bekele viewed invoice INV-1088",
    at: at(15, 9, 12),
    actor: { name: "Selam Bekele" },
  },
  {
    id: "a2",
    title: "Invoice INV-1088 sent",
    description: "ETB 12,400 for December roasting and export handling.",
    at: at(14, 16, 40),
    icon: <Send />,
    tone: "primary",
  },
  {
    id: "a3",
    title: "Payment received for INV-1071",
    description: "ETB 9,600 by mobile money, 4 days before the due date.",
    at: at(10, 11, 5),
    icon: <CircleCheck />,
    tone: "success",
  },
];

const earlierActivity: ActivityItem[] = [
  {
    id: "a4",
    title: "Hanna Tesfaye changed the payment terms to Net 30",
    at: at(2, 14, 20),
    actor: { name: "Hanna Tesfaye" },
  },
  {
    id: "a5",
    title: "Reminder sent for INV-1071",
    at: new Date(2026, 10, 25, 9, 0),
    icon: <Mail />,
  },
];

const startingFiles: Attachment[] = [
  {
    id: "f1",
    name: "Service agreement 2026.pdf",
    size: 412_000,
    type: "application/pdf",
    uploadedAt: "2026-01-08",
    uploadedBy: "Hanna Tesfaye",
  },
  {
    id: "f2",
    name: "Export licence.jpg",
    size: 1_830_000,
    type: "image/jpeg",
    uploadedAt: "2026-03-14",
    uploadedBy: "Selam Bekele",
  },
];

export default function CustomerDetailExample() {
  const [activity, setActivity] = useState(recentActivity);
  const [files, setFiles] = useState(startingFiles);
  const now = at(15, 12);

  return (
    <LinkProvider linkComponent={PreviewLink}>
      <DetailPage
        title={customer.name}
        resource="customer"
        breadcrumbs={[
          { label: "Kuraz", href: "/" },
          { label: "Customers", href: "/customers" },
          { label: customer.name },
        ]}
        media={
          <Avatar size="lg" shape="square" aria-hidden="true">
            <AvatarFallback className="bg-primary-soft text-primary-emphasis">
              {getInitials(customer.name)}
            </AvatarFallback>
          </Avatar>
        }
        status={<StatusBadge status={customer.status} />}
        meta={`${customer.contact} · ${customer.city} · Customer since 11 Mar 2024`}
        actions={
          <>
            <Button
              variant="outline"
              startIcon={<Pencil />}
              onClick={() => toast("Opens the customer form")}
            >
              Edit
            </Button>
            <Button asChild startIcon={<FilePlus2 />}>
              <Link href="/invoices/new?customer=cus-001" unstyled>
                New invoice
              </Link>
            </Button>
          </>
        }
        menuActions={[
          {
            label: "Send statement",
            icon: <Send aria-hidden="true" />,
            onSelect: () => toast.success("Statement sent", { description: customer.email }),
          },
          {
            label: "Archive",
            icon: <Archive aria-hidden="true" />,
            onSelect: () => toast("Archived customers keep their invoices"),
          },
        ]}
        onDelete={async () => {
          await wait(600);
          throw new Error(
            `${customer.name} has an unpaid balance of ${money(customer.balance)}. Archive the customer instead.`,
          );
        }}
        summary={[
          { label: "Balance due", value: money(customer.balance) },
          { label: "Paid in 2026", value: money(186_250) },
          { label: "Invoices", value: customer.invoices },
          { label: "Average time to pay", value: "9 days" },
        ]}
        tabs={[
          {
            id: "overview",
            label: "Overview",
            content: (
              <>
                <DetailPanel
                  title="Billing"
                  columns={2}
                  fields={[
                    { label: "Payment terms", value: "Net 30" },
                    { label: "Currency", value: "Ethiopian birr (ETB)" },
                    { label: "Preferred payment", value: "Mobile money" },
                    { label: "Reminders", value: "3 days before and after the due date" },
                    { label: "Late fee", value: null },
                    { label: "Purchase order", value: "Required on every invoice" },
                  ]}
                />
                <DetailPanel title="Latest activity">
                  <ActivityFeed items={activity.slice(0, 3)} now={now} locale="en-GB" />
                </DetailPanel>
              </>
            ),
          },
          {
            id: "invoices",
            label: "Invoices",
            count: customer.invoices,
            content: (
              <RelatedList
                label="Invoices"
                items={invoices.map((invoice) => ({
                  id: invoice.id,
                  title: invoice.id,
                  href: `/invoices/${invoice.id}`,
                  description: `Due ${invoice.due}`,
                  meta: money(invoice.amount),
                  status: (
                    <Badge
                      tone={invoice.status === "paid" ? "success" : "info"}
                      appearance="soft"
                      size="sm"
                    >
                      {invoice.status === "paid" ? "Paid" : "Open"}
                    </Badge>
                  ),
                }))}
                footer={
                  <Link href="/invoices?customer=cus-001" className="justify-self-start text-sm">
                    View all {customer.invoices} invoices
                  </Link>
                }
              />
            ),
          },
          {
            id: "activity",
            label: "Activity",
            content: (
              <ActivityFeed
                items={activity}
                now={now}
                locale="en-GB"
                hasMore={activity.length === recentActivity.length}
                onLoadMore={async () => {
                  await wait(700);
                  setActivity((current) => [...current, ...earlierActivity]);
                }}
              />
            ),
          },
          {
            id: "files",
            label: "Files",
            count: files.length,
            content: (
              <AttachmentList
                files={files}
                locale="en-GB"
                accept=".pdf,.jpg,.jpeg,.png"
                maxSize={10 * 1024 * 1024}
                uploadHint="PDF or images, up to 10 MB."
                onOpen={(file) => toast(`Opens ${file.name}`)}
                onUpload={async (chosen) => {
                  await wait(900);
                  setFiles((current) => [
                    ...current,
                    ...chosen.map((file, index) => ({
                      id: `up-${current.length + index + 1}`,
                      name: file.name,
                      size: file.size,
                      type: file.type,
                      uploadedAt: "2026-12-15",
                      uploadedBy: "You",
                    })),
                  ]);
                }}
                onRemove={async (file) => {
                  await wait(500);
                  setFiles((current) => current.filter((item) => item.id !== file.id));
                }}
              />
            ),
          },
        ]}
        aside={
          <>
            <DetailPanel
              title="Contact"
              fields={[
                { label: "Contact person", value: customer.contact },
                { label: "Email", value: customer.email, copyValue: customer.email },
                { label: "Phone", value: customer.phone, copyValue: customer.phone },
                { label: "City", value: customer.city },
              ]}
            />
            <DetailPanel
              title="Tax and IDs"
              fields={[
                { label: "Tax ID (TIN)", value: customer.tin, copyValue: customer.tin },
                { label: "Customer ID", value: customer.id, copyValue: customer.id },
                { label: "VAT registered", value: "Yes" },
              ]}
            />
          </>
        }
      />
    </LinkProvider>
  );
}
