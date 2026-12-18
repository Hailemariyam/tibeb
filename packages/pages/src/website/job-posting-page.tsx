"use client";

import {
  FileUploader,
  Form,
  FormField,
  FormSubmit,
  useZodForm,
  type FileUploaderLabels,
} from "@tibeb-ui/forms";
import { Badge, Button, Checkbox, Input, Link, Prose, Textarea } from "@tibeb-ui/ui";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { useId, useState, type MouseEvent, type ReactNode } from "react";
import { z } from "zod";
import { AuthFormError } from "../shared/shared.js";
import type { JobOpening } from "./careers-page.js";
import { focusIfLost } from "./focus.js";
import { formatDate, jumpToSection, toDateTime, WebsitePage } from "./shared.js";

export interface JobApplicationValues {
  name: string;
  email: string;
  phone: string;
  /** One file: the CV. */
  resume: File[];
  /** Empty unless `collectPortfolio` is set and filled in. */
  portfolio: string;
  /** Empty unless `collectCoverLetter` is set and filled in. */
  coverLetter: string;
  /** `true` once the privacy notice is accepted; always `true` without `privacyHref`. */
  consent: boolean;
}

export interface JobPostingLabels {
  back: string;
  apply: string;
  details: string;
  department: string;
  location: string;
  employmentType: string;
  workplace: string;
  salary: string;
  posted: string;
  applyTitle: string;
  applyDescription: string;
  name: string;
  nameRequired: string;
  email: string;
  emailRequired: string;
  emailInvalid: string;
  phone: string;
  phoneRequired: string;
  resume: string;
  resumeHint: (maxMegabytes: number) => string;
  resumeRequired: string;
  portfolio: string;
  portfolioInvalid: string;
  coverLetter: string;
  coverLetterHint: string;
  consent: { before: string; link: string; after: string };
  consentRequired: string;
  submit: string;
  successTitle: string;
  successDescription: (values: JobApplicationValues) => string;
  uploader?: FileUploaderLabels;
}

export const defaultJobPostingLabels: JobPostingLabels = {
  back: "All positions",
  apply: "Apply now",
  details: "About the role",
  department: "Department",
  location: "Location",
  employmentType: "Type",
  workplace: "Workplace",
  salary: "Salary",
  posted: "Posted",
  applyTitle: "Apply for this role",
  applyDescription: "It takes about five minutes. We reply to every application.",
  name: "Full name",
  nameRequired: "Enter your name",
  email: "Email",
  emailRequired: "Enter your email",
  emailInvalid: "Enter an email like name@example.com",
  phone: "Phone",
  phoneRequired: "Enter a phone number we can reach you on",
  resume: "CV",
  resumeHint: (max) => `PDF or Word, up to ${max} MB.`,
  resumeRequired: "Attach your CV",
  portfolio: "Portfolio or profile link",
  portfolioInvalid: "Enter a full link, starting with https://",
  coverLetter: "Why this role?",
  coverLetterHint: "A few lines are enough.",
  consent: { before: "I agree to the ", link: "candidate privacy notice", after: "." },
  consentRequired: "Accept the privacy notice to apply",
  submit: "Submit application",
  successTitle: "Application received",
  successDescription: (values) =>
    `Thanks, ${values.name.split(" ")[0] ?? values.name}. We've sent a confirmation to ${values.email} and will reply within two weeks.`,
};

export interface JobPostingPageProps {
  job: JobOpening;
  /** The role: what you'll do, who you are, benefits. Styled with `Prose`. */
  children: ReactNode;
  /** Sends the application. Throw an `Error` to show its message above the form. */
  onApply: (values: JobApplicationValues) => void | Promise<void>;
  /** The careers page, for the back link. */
  backHref?: string;
  /** With a privacy link, candidates must accept it. */
  privacyHref?: string;
  /** Accepted CV types, like the native `accept` attribute. Defaults to PDF and Word. */
  resumeAccept?: string;
  /** Largest CV in bytes. Defaults to 5 MB. */
  resumeMaxSize?: number;
  collectPortfolio?: boolean;
  collectCoverLetter?: boolean;
  locale?: Intl.LocalesArgument;
  labels?: Partial<JobPostingLabels>;
  className?: string;
}

/**
 * A job posting: the role's details and description, a summary that stays in view, and an
 * application form with a CV upload.
 */
export function JobPostingPage({
  job,
  children,
  onApply,
  backHref,
  privacyHref,
  resumeAccept = ".pdf,.doc,.docx",
  resumeMaxSize = 5 * 1024 * 1024,
  collectPortfolio = true,
  collectCoverLetter = true,
  locale,
  labels: labelsProp,
  className,
}: JobPostingPageProps) {
  const labels = { ...defaultJobPostingLabels, ...labelsProp };
  const titleId = useId();
  const detailsId = useId();
  const applyId = useId();
  const applyTitleId = `${applyId}-title`;
  const [applied, setApplied] = useState<JobApplicationValues | null>(null);
  const [schema] = useState(() =>
    z.object({
      name: z.string().trim().min(1, labels.nameRequired),
      email: z.string().trim().min(1, labels.emailRequired).pipe(z.email(labels.emailInvalid)),
      phone: z.string().trim().min(1, labels.phoneRequired),
      resume: z.array(z.instanceof(File)).min(1, labels.resumeRequired),
      portfolio: z.union([z.literal(""), z.url(labels.portfolioInvalid)]),
      coverLetter: z.string().trim(),
      consent: privacyHref
        ? z.boolean().refine((value) => value, labels.consentRequired)
        : z.boolean(),
    }),
  );
  const form = useZodForm(schema, {
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      resume: [],
      portfolio: "",
      coverLetter: "",
      consent: !privacyHref,
    },
  });

  const apply = async (values: JobApplicationValues) => {
    await onApply(values);
    setApplied(values);
  };

  const goToForm = (event: MouseEvent<HTMLAnchorElement>) => {
    if (jumpToSection(applyTitleId, false)) event.preventDefault();
  };

  const facts: [string, ReactNode][] = [
    [labels.department, job.department],
    [labels.location, job.location],
    ...(job.employmentType
      ? [[labels.employmentType, job.employmentType] as [string, string]]
      : []),
    ...(job.workplace ? [[labels.workplace, job.workplace] as [string, string]] : []),
    ...(job.salary ? [[labels.salary, job.salary] as [string, string]] : []),
    ...(job.postedAt
      ? [
          [
            labels.posted,
            <time key="posted" dateTime={toDateTime(job.postedAt)}>
              {formatDate(job.postedAt, locale)}
            </time>,
          ] as [string, ReactNode],
        ]
      : []),
  ];

  return (
    <WebsitePage data-slot="job-posting-page" className={className}>
      <article aria-labelledby={titleId} className="grid gap-10">
        <header className="grid max-w-3xl gap-4">
          {backHref ? (
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 justify-self-start text-sm no-underline"
            >
              <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
              {labels.back}
            </Link>
          ) : null}
          <p className="text-sm font-semibold text-primary-emphasis">{job.department}</p>
          <h1
            id={titleId}
            className="font-heading text-4xl leading-tight font-semibold tracking-tight text-balance @3xl/page:text-5xl"
          >
            {job.title}
          </h1>
          <ul className="flex flex-wrap gap-2">
            {[job.location, job.employmentType, job.workplace].filter(Boolean).map((fact) => (
              <li key={fact}>
                <Badge appearance="soft">{fact}</Badge>
              </li>
            ))}
          </ul>
        </header>
        <div className="grid gap-10 @3xl/page:grid-cols-[minmax(0,1fr)_17rem] @3xl/page:gap-14">
          <Prose>{children}</Prose>
          <aside
            aria-labelledby={detailsId}
            className="grid content-start gap-4 self-start rounded-2xl border bg-surface p-5 text-surface-foreground shadow-xs @3xl/page:sticky @3xl/page:top-24"
          >
            <h2 id={detailsId} className="font-semibold">
              {labels.details}
            </h2>
            <dl className="grid gap-3 text-sm">
              {facts.map(([term, detail]) => (
                <div key={term} className="grid gap-0.5">
                  <dt className="text-muted-foreground">{term}</dt>
                  <dd className="font-medium">{detail}</dd>
                </div>
              ))}
            </dl>
            {applied ? null : (
              <Button asChild fullWidth>
                <a href={`#${applyTitleId}`} onClick={goToForm}>
                  {labels.apply}
                </a>
              </Button>
            )}
          </aside>
        </div>
      </article>
      <section
        id={applyId}
        aria-labelledby={applyTitleId}
        className="@container/apply grid max-w-3xl gap-6 rounded-2xl border bg-surface p-5 text-surface-foreground shadow-xs @lg/page:p-8"
      >
        <div className="grid gap-1">
          <h2
            id={applyTitleId}
            className="scroll-mt-24 font-heading text-2xl font-semibold outline-none"
          >
            {labels.applyTitle}
          </h2>
          {applied ? null : (
            <p className="text-sm text-muted-foreground">{labels.applyDescription}</p>
          )}
        </div>
        {applied ? (
          <div
            ref={focusIfLost}
            tabIndex={-1}
            role="status"
            className="flex items-start gap-3 outline-none"
          >
            <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
            <div className="grid gap-1">
              <p className="font-semibold">{labels.successTitle}</p>
              <p className="text-sm text-muted-foreground">{labels.successDescription(applied)}</p>
            </div>
          </div>
        ) : (
          <Form form={form} onSubmit={apply} aria-labelledby={applyTitleId} className="grid gap-4">
            <AuthFormError />
            <div className="grid gap-4 @md/apply:grid-cols-2">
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
              <FormField
                control={form.control}
                name="phone"
                label={labels.phone}
                required
                render={({ field }) => <Input type="tel" autoComplete="tel" {...field} />}
              />
              {collectPortfolio ? (
                <FormField
                  control={form.control}
                  name="portfolio"
                  label={labels.portfolio}
                  render={({ field }) => (
                    <Input
                      type="url"
                      inputMode="url"
                      autoComplete="url"
                      placeholder="https://"
                      spellCheck={false}
                      {...field}
                    />
                  )}
                />
              ) : null}
            </div>
            <FormField
              control={form.control}
              name="resume"
              label={labels.resume}
              required
              render={({ field: { value, onChange, ...field } }) => (
                <FileUploader
                  value={value}
                  onValueChange={onChange}
                  multiple={false}
                  accept={resumeAccept}
                  maxSize={resumeMaxSize}
                  hint={labels.resumeHint(Math.round(resumeMaxSize / (1024 * 1024)))}
                  {...(labels.uploader ? { labels: labels.uploader } : {})}
                  {...field}
                />
              )}
            />
            {collectCoverLetter ? (
              <FormField
                control={form.control}
                name="coverLetter"
                label={labels.coverLetter}
                description={labels.coverLetterHint}
                render={({ field }) => <Textarea rows={5} {...field} />}
              />
            ) : null}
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
    </WebsitePage>
  );
}
