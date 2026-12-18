import { toast } from "@tibeb-ui/feedback";
import {
  Combobox,
  DateRangePicker,
  Form,
  FormField,
  FormSubmit,
  formatDateRange,
  useZodForm,
} from "@tibeb-ui/forms";
import { Textarea } from "@tibeb-ui/ui";
import { differenceInCalendarDays, startOfToday } from "date-fns";
import { z } from "zod";

const leaveTypes = [
  { value: "annual", label: "Annual leave", description: "16 working days left" },
  { value: "sick", label: "Sick leave", description: "Medical certificate after 3 days" },
  { value: "maternity", label: "Maternity leave", description: "120 days, fully paid" },
  { value: "paternity", label: "Paternity leave", description: "3 working days" },
  { value: "unpaid", label: "Unpaid leave", description: "Needs manager approval" },
];

const schema = z.object({
  type: z.string({ error: "Choose the type of leave" }),
  period: z
    .object(
      { from: z.date(), to: z.date() },
      { error: "Choose the first and last day of your leave" },
    )
    .refine(
      (range) => differenceInCalendarDays(range.to, range.from) < 30,
      "Leave of 30 days or more goes through HR. Choose a shorter period or contact HR.",
    ),
  handover: z.string().trim().min(10, "Say who covers your work, in a sentence or two"),
});

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export default function LeaveForm() {
  const form = useZodForm(schema, {
    defaultValues: { type: undefined, period: undefined, handover: "" },
  });

  return (
    <Form
      form={form}
      aria-label="Request leave"
      className="grid w-full max-w-md gap-5"
      onSubmit={async (values) => {
        await wait(800);
        toast.success("Leave request sent", {
          description: `${formatDateRange(values.period)} · waiting for Hana Tesfaye to approve.`,
        });
        form.reset();
      }}
    >
      <FormField
        control={form.control}
        name="type"
        label="Leave type"
        required
        render={({ field: { value, onChange, ...field } }) => (
          <Combobox
            options={leaveTypes}
            value={value ?? null}
            onValueChange={onChange}
            placeholder="Choose a leave type"
            searchLabel="Search leave types"
            {...field}
          />
        )}
      />
      <FormField
        control={form.control}
        name="period"
        label="Dates"
        description="Both days are included."
        required
        render={({ field: { value, onChange, ...field } }) => (
          <DateRangePicker
            value={value ?? null}
            onValueChange={onChange}
            minDate={startOfToday()}
            {...field}
          />
        )}
      />
      <FormField
        control={form.control}
        name="handover"
        label="Handover notes"
        required
        render={({ field }) => <Textarea rows={3} {...field} />}
      />
      <FormSubmit className="justify-self-start">Send request</FormSubmit>
    </Form>
  );
}
