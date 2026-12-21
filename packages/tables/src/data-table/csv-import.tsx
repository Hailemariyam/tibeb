"use client";

import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { cn, formatNumber } from "@tibeb-ui/utils";
import { CircleCheck, FileSpreadsheet, TriangleAlert, Upload } from "lucide-react";
import { useId, useState, type DragEvent, type ReactNode } from "react";
import { downloadFile, parseCsv, toCsv } from "./csv.js";

export interface CsvImportField {
  /** The key of the imported record, e.g. "email". */
  key: string;
  /** Shown while mapping, e.g. "Email". */
  label: string;
  /** Rows without a value here are not imported. */
  required?: boolean;
  /** Other column headings that mean this field, matched case-insensitively: ["e-mail", "mail"]. */
  aliases?: string[];
  /** Return a message when the value is not acceptable, e.g. "Enter a valid email". */
  validate?: (value: string) => string | undefined;
  /** Turn the text into the record's value, e.g. `Number`. Runs after validation. */
  parse?: (value: string) => unknown;
  /** An example value for the template file. */
  example?: string;
}

export interface CsvImportProblem {
  /** The row's line in the file, counting the heading row as line 1. */
  line: number;
  field: string;
  message: string;
}

export interface CsvImportLabels {
  title: string;
  description: ReactNode;
  steps: [string, string, string];
  step: (current: number, total: number, name: string) => string;
  dropzone: string;
  dropzoneHint: string;
  chooseFile: string;
  template: string;
  notCsv: string;
  emptyFile: string;
  tooManyRows: (max: number) => string;
  readFailed: string;
  column: string;
  field: string;
  skip: string;
  required: string;
  requiredMissing: (fields: string) => string;
  sample: string;
  ready: (count: number) => string;
  problems: (count: number) => string;
  problemLine: (problem: CsvImportProblem) => string;
  moreProblems: (count: number) => string;
  missingValue: (field: string) => string;
  back: string;
  next: string;
  cancel: string;
  import: (count: number) => string;
  importing: string;
  importFailed: string;
}

export const defaultCsvImportLabels: CsvImportLabels = {
  title: "Import from CSV",
  description:
    "Upload a spreadsheet saved as CSV, match its columns, then review before importing.",
  steps: ["Upload", "Match columns", "Review"],
  step: (current, total, name) => `Step ${current} of ${total}: ${name}`,
  dropzone: "Drop a CSV file here",
  dropzoneHint: "or choose one from your device. The first row must hold the column headings.",
  chooseFile: "Choose file",
  template: "Download a template",
  notCsv: "That file isn't a CSV. In your spreadsheet app, choose Save as or Export, then CSV.",
  emptyFile: "That file has headings but no rows to import.",
  tooManyRows: (max) => `That file has more than ${max} rows. Split it into smaller files.`,
  readFailed: "The file couldn't be read. Try saving it again.",
  column: "Column in your file",
  field: "Field",
  skip: "Don't import",
  required: "Required",
  requiredMissing: (fields) => `Match a column to ${fields} to continue.`,
  sample: "Example",
  ready: (count) => `${count} ${count === 1 ? "row is" : "rows are"} ready to import`,
  problems: (count) =>
    `${count} ${count === 1 ? "row needs" : "rows need"} attention and will be skipped`,
  problemLine: (problem) => `Line ${problem.line}, ${problem.field}: ${problem.message}`,
  moreProblems: (count) => `And ${count} more.`,
  missingValue: (field) => `${field} is required`,
  back: "Back",
  next: "Continue",
  cancel: "Cancel",
  import: (count) => `Import ${count} ${count === 1 ? "row" : "rows"}`,
  importing: "Importing…",
  importFailed: "The import failed. Nothing was saved; try again.",
};

export interface CsvImportDialogProps<TRecord> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The fields a row becomes, in the order they are shown. */
  fields: CsvImportField[];
  /**
   * Save the valid rows. Throw to keep the dialog open with an error; resolve to close it. Each
   * record holds the parsed value of every matched field.
   */
  onImport: (records: TRecord[]) => void | Promise<void>;
  /** Refuse files with more rows than this. Defaults to 5,000. */
  maxRows?: number;
  /** Offer a template file with the field headings and an example row, named like this. */
  templateFilename?: string;
  /** Locale for counts. */
  locale?: string;
  labels?: Partial<CsvImportLabels>;
}

const SKIP = "__skip";
const PREVIEW_ROWS = 5;
const LISTED_PROBLEMS = 6;

const normalize = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

/** Pick, for each field, the column whose heading matches its key, label or an alias. */
function autoMatch(fields: CsvImportField[], headings: string[]): Record<string, string> {
  const normalized = headings.map(normalize);
  const taken = new Set<number>();
  const mapping: Record<string, string> = {};
  for (const field of fields) {
    const names = [field.key, field.label, ...(field.aliases ?? [])].map(normalize);
    const index = normalized.findIndex((heading, i) => !taken.has(i) && names.includes(heading));
    if (index >= 0) {
      taken.add(index);
      mapping[field.key] = String(index);
    } else {
      mapping[field.key] = SKIP;
    }
  }
  return mapping;
}

interface Parsed {
  name: string;
  headings: string[];
  rows: string[][];
}

/**
 * Import records from a CSV file in three steps: upload (drop or choose a file), match its
 * columns to your fields (matched automatically by heading where possible), and review what
 * will be imported, with every problem listed by line. Rows with problems are skipped.
 *
 * @example
 * <CsvImportDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   fields={[
 *     { key: "name", label: "Name", required: true },
 *     { key: "email", label: "Email", required: true, validate: (v) => (v.includes("@") ? undefined : "Enter a valid email") },
 *   ]}
 *   onImport={(records) => api.customers.import(records)}
 * />
 */
export function CsvImportDialog<TRecord = Record<string, unknown>>({
  open,
  onOpenChange,
  fields,
  onImport,
  maxRows = 5000,
  templateFilename,
  locale,
  labels: labelOverrides,
}: CsvImportDialogProps<TRecord>) {
  const labels = { ...defaultCsvImportLabels, ...labelOverrides };
  const id = useId();
  const [step, setStep] = useState(0);
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const count = (value: number) => formatNumber(value, { locale });

  function reset() {
    setStep(0);
    setParsed(null);
    setMapping({});
    setFileError(null);
    setImportError(null);
    setImporting(false);
  }

  function changeOpen(next: boolean) {
    if (importing) return;
    onOpenChange(next);
    if (!next) reset();
  }

  async function readFile(file: File | undefined) {
    if (!file) return;
    setFileError(null);
    const looksLikeCsv =
      /\.(csv|txt)$/i.test(file.name) || file.type === "text/csv" || file.type === "text/plain";
    if (!looksLikeCsv) {
      setFileError(labels.notCsv);
      return;
    }
    try {
      const table = parseCsv(await file.text());
      const [headings = [], ...rows] = table;
      if (rows.length === 0) {
        setFileError(labels.emptyFile);
        return;
      }
      if (rows.length > maxRows) {
        setFileError(labels.tooManyRows(maxRows));
        return;
      }
      setParsed({ name: file.name, headings, rows });
      setMapping(autoMatch(fields, headings));
      setStep(1);
    } catch {
      setFileError(labels.readFailed);
    }
  }

  function onDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setDragging(false);
    void readFile(event.dataTransfer.files[0]);
  }

  const missingRequired = fields.filter(
    (field) => field.required && (mapping[field.key] ?? SKIP) === SKIP,
  );

  // Build the records and list what is wrong with the rest.
  const review = (() => {
    if (!parsed) return { records: [] as TRecord[], problems: [] as CsvImportProblem[], bad: 0 };
    const records: TRecord[] = [];
    const problems: CsvImportProblem[] = [];
    let bad = 0;
    parsed.rows.forEach((row, rowIndex) => {
      const record: Record<string, unknown> = {};
      let ok = true;
      for (const field of fields) {
        const column = mapping[field.key] ?? SKIP;
        if (column === SKIP) continue;
        const value = (row[Number(column)] ?? "").trim();
        const line = rowIndex + 2;
        if (value === "") {
          if (field.required) {
            ok = false;
            problems.push({ line, field: field.label, message: labels.missingValue(field.label) });
          }
          continue;
        }
        const message = field.validate?.(value);
        if (message) {
          ok = false;
          problems.push({ line, field: field.label, message });
          continue;
        }
        record[field.key] = field.parse ? field.parse(value) : value;
      }
      if (ok) records.push(record as TRecord);
      else bad += 1;
    });
    return { records, problems, bad };
  })();

  async function runImport() {
    setImporting(true);
    setImportError(null);
    try {
      await onImport(review.records);
      setImporting(false);
      onOpenChange(false);
      reset();
    } catch (error) {
      setImporting(false);
      setImportError(error instanceof Error && error.message ? error.message : labels.importFailed);
    }
  }

  function downloadTemplate() {
    if (!templateFilename) return;
    const header = fields.map((field) => field.label);
    const example = fields.map((field) => field.example ?? "");
    downloadFile(`${templateFilename}.csv`, toCsv([header, example]), "text/csv;charset=utf-8");
  }

  const mappedFields = fields.filter((field) => (mapping[field.key] ?? SKIP) !== SKIP);

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent size="lg" className="max-h-[min(44rem,92vh)] grid-rows-[auto_auto_1fr_auto]">
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{labels.description}</DialogDescription>
        </DialogHeader>

        <ol className="flex items-center gap-2 text-xs" aria-label={labels.title}>
          {labels.steps.map((name, index) => (
            <li
              key={name}
              aria-current={index === step ? "step" : undefined}
              className={cn(
                "flex items-center gap-2 font-medium",
                index === step ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {index > 0 ? <span aria-hidden="true" className="h-px w-6 bg-border" /> : null}
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-6 place-items-center rounded-full border tabular-nums",
                  index < step && "border-primary bg-primary text-primary-foreground",
                  index === step && "border-primary text-primary-emphasis",
                )}
              >
                {index < step ? <CircleCheck className="size-3.5" /> : count(index + 1)}
              </span>
              <span className="sr-only">{labels.step(index + 1, labels.steps.length, name)}</span>
              <span aria-hidden="true" className="max-sm:hidden">
                {name}
              </span>
            </li>
          ))}
        </ol>

        <div className="-mx-6 min-h-0 overflow-y-auto px-6">
          {step === 0 ? (
            <div className="grid gap-3">
              <label
                htmlFor={`${id}-file`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={cn(
                  "grid cursor-pointer justify-items-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                  dragging
                    ? "border-primary bg-primary-soft"
                    : "hover:border-primary/60 hover:bg-muted/40",
                )}
              >
                <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-emphasis">
                  <Upload aria-hidden="true" className="size-5" />
                </span>
                <span className="grid gap-1">
                  <span className="font-medium">{labels.dropzone}</span>
                  <span className="text-sm text-muted-foreground">{labels.dropzoneHint}</span>
                </span>
                <span className="inline-flex h-control-sm items-center rounded-md border bg-surface px-3 text-sm font-medium shadow-xs">
                  {labels.chooseFile}
                </span>
                <input
                  id={`${id}-file`}
                  type="file"
                  accept=".csv,text/csv"
                  className="sr-only"
                  aria-describedby={fileError ? `${id}-file-error` : undefined}
                  onChange={(event) => {
                    void readFile(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
              {fileError ? (
                <p
                  id={`${id}-file-error`}
                  role="alert"
                  className="flex items-start gap-2 text-sm text-destructive"
                >
                  <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  {fileError}
                </p>
              ) : null}
              {templateFilename ? (
                <Button
                  variant="link"
                  size="sm"
                  className="justify-self-start"
                  startIcon={<FileSpreadsheet />}
                  onClick={downloadTemplate}
                >
                  {labels.template}
                </Button>
              ) : null}
            </div>
          ) : null}

          {step === 1 && parsed ? (
            <div className="grid gap-3">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <FileSpreadsheet aria-hidden="true" className="size-4" />
                <span className="truncate font-medium text-foreground">{parsed.name}</span>
                <span>· {count(parsed.rows.length)}</span>
              </p>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th scope="col" className="py-2 pe-3 text-start font-medium">
                      {labels.field}
                    </th>
                    <th scope="col" className="py-2 pe-3 text-start font-medium">
                      {labels.column}
                    </th>
                    <th scope="col" className="py-2 text-start font-medium max-sm:hidden">
                      {labels.sample}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((field) => {
                    const column = mapping[field.key] ?? SKIP;
                    const sample =
                      column === SKIP
                        ? ""
                        : (parsed.rows.find((row) => row[Number(column)]?.trim())?.[
                            Number(column)
                          ] ?? "");
                    return (
                      <tr key={field.key} className="border-b last:border-b-0">
                        <th scope="row" className="py-2 pe-3 text-start font-medium">
                          <span id={`${id}-${field.key}`}>{field.label}</span>
                          {field.required ? (
                            <Badge size="sm" appearance="outline" className="ms-2">
                              {labels.required}
                            </Badge>
                          ) : null}
                        </th>
                        <td className="py-2 pe-3">
                          <Select
                            value={column}
                            onValueChange={(value) =>
                              setMapping((current) => ({ ...current, [field.key]: value }))
                            }
                          >
                            <SelectTrigger
                              size="sm"
                              className="w-full min-w-40"
                              aria-labelledby={`${id}-${field.key}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={SKIP}>{labels.skip}</SelectItem>
                              {parsed.headings.map((heading, index) => (
                                <SelectItem key={index} value={String(index)}>
                                  {heading || `#${count(index + 1)}`}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="max-w-48 truncate py-2 text-muted-foreground max-sm:hidden">
                          {sample}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {missingRequired.length > 0 ? (
                <p className="text-sm text-muted-foreground">
                  {labels.requiredMissing(missingRequired.map((field) => field.label).join(", "))}
                </p>
              ) : null}
            </div>
          ) : null}

          {step === 2 && parsed ? (
            <div className="grid gap-4">
              <div className="grid gap-2 sm:grid-cols-2">
                <p className="flex items-center gap-2 rounded-lg border border-success/30 bg-success-soft px-3 py-2 text-sm font-medium text-success-emphasis">
                  <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
                  {labels.ready(review.records.length)}
                </p>
                {review.bad > 0 ? (
                  <p className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2 text-sm font-medium text-warning-emphasis">
                    <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
                    {labels.problems(review.bad)}
                  </p>
                ) : null}
              </div>
              {review.problems.length > 0 ? (
                <ul className="grid gap-1 text-sm">
                  {review.problems.slice(0, LISTED_PROBLEMS).map((problem, index) => (
                    <li key={index} className="text-muted-foreground">
                      {labels.problemLine(problem)}
                    </li>
                  ))}
                  {review.problems.length > LISTED_PROBLEMS ? (
                    <li className="text-muted-foreground">
                      {labels.moreProblems(review.problems.length - LISTED_PROBLEMS)}
                    </li>
                  ) : null}
                </ul>
              ) : null}
              {review.records.length > 0 ? (
                <div
                  role="region"
                  aria-labelledby={`${id}-preview`}
                  // Scrollable regions must be focusable (WCAG 2.1.1).
                  // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
                  tabIndex={0}
                  className="overflow-x-auto rounded-lg border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                >
                  <table className="w-full text-sm">
                    <caption
                      id={`${id}-preview`}
                      className="caption-bottom px-3 py-2 text-start text-xs text-muted-foreground"
                    >
                      {labels.steps[2]}: {count(Math.min(PREVIEW_ROWS, review.records.length))} /{" "}
                      {count(review.records.length)}
                    </caption>
                    <thead className="bg-muted/50">
                      <tr>
                        {mappedFields.map((field) => (
                          <th
                            key={field.key}
                            scope="col"
                            className="px-3 py-2 text-start font-medium whitespace-nowrap text-muted-foreground"
                          >
                            {field.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {review.records.slice(0, PREVIEW_ROWS).map((record, index) => (
                        <tr key={index} className="border-t">
                          {mappedFields.map((field) => (
                            <td key={field.key} className="px-3 py-2 whitespace-nowrap">
                              {String((record as Record<string, unknown>)[field.key] ?? "")}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
              {importError ? (
                <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
                  <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  {importError}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <DialogFooter>
          {step > 0 ? (
            <Button
              variant="ghost"
              className="sm:me-auto"
              disabled={importing}
              onClick={() => setStep(step - 1)}
            >
              {labels.back}
            </Button>
          ) : null}
          <Button variant="outline" disabled={importing} onClick={() => changeOpen(false)}>
            {labels.cancel}
          </Button>
          {step === 1 ? (
            <Button disabled={missingRequired.length > 0} onClick={() => setStep(2)}>
              {labels.next}
            </Button>
          ) : null}
          {step === 2 ? (
            <Button
              disabled={review.records.length === 0 || importing}
              aria-busy={importing || undefined}
              onClick={() => void runImport()}
            >
              {importing ? labels.importing : labels.import(review.records.length)}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
