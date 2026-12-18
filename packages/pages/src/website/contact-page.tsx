"use client";

import { Form, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import {
  Button,
  Checkbox,
  Input,
  Link,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { CircleCheck, MapPin } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { z } from "zod";
import { AuthFormError } from "../shared/shared.js";
import { focusFirstFieldIfLost, focusIfLost } from "./focus.js";
import { PageIntro, WebsitePage } from "./shared.js";

export interface ContactValues {
  name: string;
  email: string;
  /** Empty unless `collectCompany` is set. */
  company: string;
  /** Empty unless `collectPhone` is set. */
  phone: string;
  /** The chosen topic's value; empty without `topics`. */
  topic: string;
  message: string;
  /** `true` once the privacy policy is accepted; always `true` without `privacyHref`. */
  consent: boolean;
}

export interface ContactTopic {
  value: string;
  label: string;
}

export interface ContactChannel {
  /** A decorative icon. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** What to use: an address, a number, a handle. */
  value: ReactNode;
  /** Makes the value a link, such as `mailto:` or `tel:`. */
  href?: string;
}

export interface ContactOffice {
  name: string;
  /** Address lines. */
  address: readonly string[];
  hours?: ReactNode;
  phone?: string;
  email?: string;
  /** A map or directions URL. Opens in a new tab. */
  mapHref?: string;
}

export interface ContactLabels {
  eyebrow: string;
  title: string;
  description: string;
  formTitle: string;
  name: string;
  nameRequired: string;
  email: string;
  emailRequired: string;
  emailInvalid: string;
  company: string;
  phone: string;
  topic: string;
  topicPlaceholder: string;
  topicRequired: string;
  message: string;
  messageHint: string;
  messageRequired: string;
  messageTooLong: (max: number) => string;
  /** Text around the privacy link: `before`, link, `after`. */
  consent: { before: string; link: string; after: string };
  consentRequired: string;
  submit: string;
  successTitle: string;
  successDescription: (values: ContactValues) => string;
  sendAnother: string;
  channelsTitle: string;
  officesTitle: string;
  directions: string;
  newTab: string;
}

export const defaultContactLabels: ContactLabels = {
  eyebrow: "Contact",
  title: "Talk to us",
  description:
    "Questions about the product, pricing or a partnership? We reply within one working day.",
  formTitle: "Send us a message",
  name: "Full name",
  nameRequired: "Enter your name",
  email: "Email",
  emailRequired: "Enter your email",
  emailInvalid: "Enter an email like name@example.com",
  company: "Company",
  phone: "Phone",
  topic: "Topic",
  topicPlaceholder: "Choose a topic",
  topicRequired: "Choose what your message is about",
  message: "Message",
  messageHint: "Tell us what you need and any deadlines.",
  messageRequired: "Write a message of at least 10 characters",
  messageTooLong: (max) => `Keep the message under ${max.toLocaleString()} characters`,
  consent: { before: "I agree to the ", link: "privacy policy", after: "." },
  consentRequired: "Accept the privacy policy to send your message",
  submit: "Send message",
  successTitle: "Message sent",
  successDescription: (values) =>
    `Thanks, ${values.name.split(" ")[0] ?? values.name}. We'll reply to ${values.email} within one working day.`,
  sendAnother: "Send another message",
  channelsTitle: "Other ways to reach us",
  officesTitle: "Offices",
  directions: "Directions",
  newTab: "(opens in a new tab)",
};

export interface ContactPageProps {
  /** Sends the message. Throw an `Error` to show its message above the form. */
  onSubmit: (values: ContactValues) => void | Promise<void>;
  /** Topics to choose from, such as Sales, Support and Press. Required when given. */
  topics?: readonly ContactTopic[];
  collectCompany?: boolean;
  collectPhone?: boolean;
  /** With a privacy link, people must accept it before sending. */
  privacyHref?: string;
  /** Longest message, in characters. Defaults to 2,000. */
  maxMessageLength?: number;
  channels?: readonly ContactChannel[];
  offices?: readonly ContactOffice[];
  defaultValues?: Partial<ContactValues>;
  labels?: Partial<ContactLabels>;
  className?: string;
}

/**
 * A contact page: a validated message form with topics and consent, other ways to get in
 * touch, and office addresses.
 */
export function ContactPage({
  onSubmit,
  topics = [],
  collectCompany = false,
  collectPhone = false,
  privacyHref,
  maxMessageLength = 2000,
  channels = [],
  offices = [],
  defaultValues,
  labels: labelsProp,
  className,
}: ContactPageProps) {
  const labels = { ...defaultContactLabels, ...labelsProp };
  const titleId = useId();
  const formTitleId = useId();
  const [sent, setSent] = useState<ContactValues | null>(null);
  // After "Send another message", focus returns to the form's first field (never on load).
  const [round, setRound] = useState(0);
  const [schema] = useState(() =>
    z.object({
      name: z.string().trim().min(1, labels.nameRequired),
      email: z.string().trim().min(1, labels.emailRequired).pipe(z.email(labels.emailInvalid)),
      company: z.string().trim(),
      phone: z.string().trim(),
      topic: topics.length > 0 ? z.string().min(1, labels.topicRequired) : z.string(),
      message: z
        .string()
        .trim()
        .min(10, labels.messageRequired)
        .max(maxMessageLength, labels.messageTooLong(maxMessageLength)),
      consent: privacyHref
        ? z.boolean().refine((value) => value, labels.consentRequired)
        : z.boolean(),
    }),
  );
  const initialValues: ContactValues = {
    name: "",
    email: "",
    company: "",
    phone: "",
    topic: "",
    message: "",
    consent: !privacyHref,
    ...defaultValues,
  };
  const form = useZodForm(schema, { defaultValues: initialValues });

  const send = async (values: ContactValues) => {
    await onSubmit(values);
    setSent(values);
    form.reset(initialValues);
  };

  const hasSide = channels.length > 0 || offices.length > 0;

  return (
    <WebsitePage data-slot="contact-page" aria-labelledby={titleId} className={className}>
      <PageIntro
        titleId={titleId}
        eyebrow={labels.eyebrow}
        title={labels.title}
        description={labels.description}
      />
      <div
        className={cn(
          "grid gap-12",
          hasSide && "@3xl/page:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] @3xl/page:gap-14",
        )}
      >
        <section
          aria-labelledby={formTitleId}
          className="@container/contact-form grid content-start gap-6 rounded-2xl border bg-surface p-5 text-surface-foreground shadow-xs @lg/page:p-8"
        >
          <h2 id={formTitleId} className="font-heading text-xl font-semibold">
            {labels.formTitle}
          </h2>
          {sent ? (
            <div
              ref={focusIfLost}
              tabIndex={-1}
              role="status"
              className="grid justify-items-start gap-4 outline-none"
            >
              <div className="flex items-start gap-3">
                <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
                <div className="grid gap-1">
                  <p className="font-semibold">{labels.successTitle}</p>
                  <p className="text-sm text-muted-foreground">{labels.successDescription(sent)}</p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setSent(null);
                  setRound((value) => value + 1);
                }}
              >
                {labels.sendAnother}
              </Button>
            </div>
          ) : (
            <Form
              ref={round > 0 ? focusFirstFieldIfLost : undefined}
              form={form}
              onSubmit={send}
              aria-labelledby={formTitleId}
              className="grid gap-4"
            >
              <AuthFormError />
              <div className="grid gap-4 @md/contact-form:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  label={labels.name}
                  required
                  render={({ field }) => <Input autoComplete="name" {...field} />}
                />
                <FormField
                  control={form.control}
                  name="email"
                  label={labels.email}
                  required
                  render={({ field }) => (
                    <Input
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      spellCheck={false}
                      autoCapitalize="none"
                      {...field}
                    />
                  )}
                />
                {collectCompany ? (
                  <FormField
                    control={form.control}
                    name="company"
                    label={labels.company}
                    render={({ field }) => <Input autoComplete="organization" {...field} />}
                  />
                ) : null}
                {collectPhone ? (
                  <FormField
                    control={form.control}
                    name="phone"
                    label={labels.phone}
                    render={({ field }) => <Input type="tel" autoComplete="tel" {...field} />}
                  />
                ) : null}
              </div>
              {topics.length > 0 ? (
                <FormField
                  control={form.control}
                  name="topic"
                  label={labels.topic}
                  required
                  render={({ field: { value, onChange, onBlur, ref, name, disabled } }) => (
                    <Select value={value} onValueChange={onChange} name={name} disabled={disabled}>
                      <SelectTrigger ref={ref} onBlur={onBlur}>
                        <SelectValue placeholder={labels.topicPlaceholder} />
                      </SelectTrigger>
                      <SelectContent>
                        {topics.map((topic) => (
                          <SelectItem key={topic.value} value={topic.value}>
                            {topic.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              ) : null}
              <FormField
                control={form.control}
                name="message"
                label={labels.message}
                description={labels.messageHint}
                required
                render={({ field }) => <Textarea rows={6} {...field} />}
              />
              {privacyHref ? (
                <FormField
                  control={form.control}
                  name="consent"
                  orientation="horizontal"
                  label={
                    <span>
                      {labels.consent.before}
                      <Link href={privacyHref}>{labels.consent.link}</Link>
                      {labels.consent.after}
                    </span>
                  }
                  render={({ field: { value, onChange, ...field } }) => (
                    <Checkbox
                      checked={value}
                      onCheckedChange={(checked) => onChange(checked === true)}
                      {...field}
                    />
                  )}
                />
              ) : null}
              <FormSubmit size="lg" className="justify-self-start">
                {labels.submit}
              </FormSubmit>
            </Form>
          )}
        </section>
        {hasSide ? (
          <div className="grid content-start gap-12">
            {channels.length > 0 ? (
              <ContactChannels title={labels.channelsTitle} channels={channels} />
            ) : null}
            {offices.length > 0 ? <ContactOffices offices={offices} labels={labels} /> : null}
          </div>
        ) : null}
      </div>
    </WebsitePage>
  );
}

function ContactChannels({
  title,
  channels,
}: {
  title: string;
  channels: readonly ContactChannel[];
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="grid gap-5">
      <h2 id={titleId} className="font-heading text-xl font-semibold">
        {title}
      </h2>
      <ul className="grid gap-5">
        {channels.map((channel, index) => (
          <li key={index} className="flex gap-4">
            {channel.icon ? (
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-emphasis [&_svg]:size-5"
              >
                {channel.icon}
              </span>
            ) : null}
            <div className="grid gap-0.5 text-sm">
              <h3 className="font-semibold">{channel.title}</h3>
              {channel.description ? (
                <p className="text-muted-foreground">{channel.description}</p>
              ) : null}
              {channel.href ? (
                <Link href={channel.href} className="justify-self-start">
                  {channel.value}
                </Link>
              ) : (
                <p className="font-medium">{channel.value}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ContactOffices({
  offices,
  labels,
}: {
  offices: readonly ContactOffice[];
  labels: ContactLabels;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="grid gap-5">
      <h2 id={titleId} className="font-heading text-xl font-semibold">
        {labels.officesTitle}
      </h2>
      <ul className="grid gap-4">
        {offices.map((office) => (
          <li key={office.name} className="grid gap-2 rounded-xl border p-4 text-sm">
            <h3 className="font-semibold">{office.name}</h3>
            <address className="grid gap-0.5 text-muted-foreground not-italic">
              {office.address.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
            {office.hours ? <p className="text-muted-foreground">{office.hours}</p> : null}
            {office.phone || office.email || office.mapHref ? (
              <p className="flex flex-wrap gap-x-4 gap-y-1">
                {office.phone ? (
                  <Link href={`tel:${office.phone.replace(/[^\d+]/g, "")}`}>{office.phone}</Link>
                ) : null}
                {office.email ? <Link href={`mailto:${office.email}`}>{office.email}</Link> : null}
                {office.mapHref ? (
                  <Link
                    href={office.mapHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1"
                  >
                    <MapPin aria-hidden="true" className="size-3.5" />
                    <span aria-hidden="true">{labels.directions}</span>
                    <span className="sr-only">{`${labels.directions} ${office.name} ${labels.newTab}`}</span>
                  </Link>
                ) : null}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
