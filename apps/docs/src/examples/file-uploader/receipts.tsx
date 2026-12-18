import { FileUploader, getFileKey } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useEffect, useRef, useState } from "react";

const MAX_SIZE = 5 * 1024 * 1024;

export default function FileUploaderReceipts() {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const timers = useRef(new Map<string, number>());

  // Stop simulated uploads when the example unmounts.
  useEffect(() => {
    const running = timers.current;
    return () => running.forEach((timer) => window.clearInterval(timer));
  }, []);

  // Simulates an upload: real code would send the file and report progress events.
  function upload(file: File) {
    const key = getFileKey(file);
    setProgress((current) => ({ ...current, [key]: 0 }));
    const timer = window.setInterval(() => {
      setProgress((current) => {
        const next = Math.min(100, (current[key] ?? 0) + 8 + Math.round(Math.random() * 12));
        if (next >= 100) window.clearInterval(timer);
        return { ...current, [key]: next };
      });
    }, 250);
    timers.current.set(key, timer);
    // A scanned PDF named "blurry" fails, to show the error state.
    if (/blurry/i.test(file.name)) {
      window.setTimeout(() => {
        window.clearInterval(timer);
        setErrors((current) => ({
          ...current,
          [key]: "The scan is too blurry to read. Upload a clearer photo.",
        }));
      }, 900);
    }
  }

  return (
    <Field className="w-full max-w-md">
      <FieldLabel>Expense receipts</FieldLabel>
      <FileUploader
        value={files}
        onValueChange={(next) => {
          const added = next.filter((file) => !files.includes(file));
          for (const file of files) {
            if (!next.includes(file)) window.clearInterval(timers.current.get(getFileKey(file)));
          }
          setFiles(next);
          added.forEach(upload);
        }}
        accept="image/png,image/jpeg,.pdf"
        maxSize={MAX_SIZE}
        maxFiles={5}
        progress={progress}
        fileErrors={errors}
        hint="PNG, JPG or PDF, up to 5 MB each. Five files at most."
      />
      <FieldDescription>
        Attach one receipt per expense. Name a file &ldquo;blurry&rdquo; to see a failed upload.
      </FieldDescription>
    </Field>
  );
}
