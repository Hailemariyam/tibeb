import { AdminApp } from "@tibeb-ui/template-admin";

// The whole admin, embedded: its theme stays inside, and pages change without touching the URL.
export default function AdminTemplate() {
  return <AdminApp embedded className="h-[48rem]" />;
}
