import { toast } from "@tibeb-ui/feedback";
import { FileUploader, Form, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import { z } from "zod";

const schema = z.object({
  license: z.array(z.instanceof(File)).min(1, "Attach your trade license to continue"),
});

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export default function FileUploaderForm() {
  const form = useZodForm(schema, { defaultValues: { license: [] } });

  return (
    <Form
      form={form}
      aria-label="Verify your business"
      className="grid w-full max-w-md gap-5"
      onSubmit={async (values) => {
        await wait(900);
        toast.success("License sent for review", {
          description: `${values.license[0]?.name ?? "Your file"} · we reply within 2 working days.`,
        });
        form.reset();
      }}
    >
      <FormField
        control={form.control}
        name="license"
        label="Trade license"
        required
        render={({ field: { value, onChange, ...field } }) => (
          <FileUploader
            value={value}
            onValueChange={onChange}
            multiple={false}
            accept="image/*,.pdf"
            maxSize={10 * 1024 * 1024}
            hint="A photo or PDF of the current license, up to 10 MB."
            labels={{ dropzone: "Drag the license here, or", browse: "Choose file" }}
            {...field}
          />
        )}
      />
      <FormSubmit className="justify-self-start">Submit for review</FormSubmit>
    </Form>
  );
}
