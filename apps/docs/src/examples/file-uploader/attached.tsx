import { FileUploader, getFileKey } from "@tibeb-ui/forms";
import { Field, FieldDescription, FieldLabel } from "@tibeb-ui/ui";
import { useState } from "react";

// Placeholder files of a realistic size, standing in for documents chosen earlier.
function sample(name: string, type: string, kilobytes: number) {
  return new File([new Uint8Array(kilobytes * 1024)], name, { type, lastModified: 1_766_000_000 });
}

const statements = sample("audited-statements-2017-EC.pdf", "application/pdf", 2_340);
const valuation = sample("collateral-valuation.xlsx", "application/vnd.ms-excel", 418);
const license = sample("trade-license-scan.jpg", "image/jpeg", 3_870);

export default function FileUploaderAttached() {
  const [files, setFiles] = useState([statements, valuation, license]);

  return (
    <Field className="w-full max-w-md">
      <FieldLabel>Loan application documents</FieldLabel>
      <FileUploader
        value={files}
        onValueChange={setFiles}
        accept=".pdf,.xlsx,image/*"
        maxSize={10 * 1024 * 1024}
        maxFiles={6}
        hint="PDF, Excel or a photo, up to 10 MB each."
        // A finished upload, one under way and one the server refused.
        progress={{
          [getFileKey(statements)]: 100,
          [getFileKey(valuation)]: 64,
          [getFileKey(license)]: 100,
        }}
        fileErrors={{
          [getFileKey(license)]: "The stamp is not readable. Scan the license again.",
        }}
      />
      <FieldDescription>
        The credit officer sees these files with your application.
      </FieldDescription>
    </Field>
  );
}
