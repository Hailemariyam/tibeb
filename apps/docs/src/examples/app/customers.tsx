import { toast } from "@tibeb-ui/feedback";
import { CrudPage } from "@tibeb-ui/pages";
import { Button, LinkProvider } from "@tibeb-ui/ui";
import { Archive, ArchiveRestore, Send } from "lucide-react";
import { useState } from "react";
import { PreviewLink, wait } from "../website/kuraz-content";
import {
  customerColumns,
  customerFacets,
  customerForm,
  CustomerCard,
  customers,
  type Customer,
} from "./kuraz-customers";

export default function CustomersExample() {
  const [rows, setRows] = useState(customers);

  const archive = (chosen: Customer[], status: Customer["status"]) =>
    setRows((current) =>
      current.map((row) => (chosen.some((item) => item.id === row.id) ? { ...row, status } : row)),
    );

  return (
    <LinkProvider linkComponent={PreviewLink}>
      <CrudPage
        title="Customers"
        description="Businesses you invoice. Balances update as payments arrive."
        breadcrumbs={[
          { label: "Kuraz", href: "/" },
          { label: "Sales", href: "/sales" },
          { label: "Customers" },
        ]}
        resource={{ singular: "customer", plural: "customers" }}
        columns={customerColumns}
        data={rows}
        getRowId={(customer) => customer.id}
        getRowLabel={(customer) => customer.name}
        facets={customerFacets}
        pageSize={8}
        pageSizeOptions={[8, 16, 32]}
        renderCard={CustomerCard}
        exportOptions={{ filename: "kuraz-customers" }}
        form={customerForm}
        onCreate={async (values) => {
          await wait(700);
          if (rows.some((row) => row.name.toLowerCase() === values.name.toLowerCase())) {
            throw new Error(`${values.name} is already a customer.`);
          }
          const created: Customer = {
            ...values,
            id: `cus-${String(rows.length + 1).padStart(3, "0")}`,
            status: "active",
            balance: 0,
            invoices: 0,
            since: new Date().toISOString().slice(0, 10),
          };
          setRows((current) => [created, ...current]);
          return created;
        }}
        onUpdate={async (customer, values) => {
          await wait(600);
          setRows((current) =>
            current.map((row) => (row.id === customer.id ? { ...row, ...values } : row)),
          );
        }}
        onDelete={async (chosen) => {
          await wait(700);
          // Your API decides; throwing shows the message in the dialog.
          const owing = chosen.filter((customer) => customer.balance > 0);
          if (owing.length > 0) {
            throw new Error(
              owing.length === 1
                ? `${owing[0]!.name} has an unpaid balance. Archive the customer instead.`
                : `${owing.length} of these customers have unpaid balances. Archive them instead.`,
            );
          }
          setRows((current) =>
            current.filter((row) => !chosen.some((customer) => customer.id === row.id)),
          );
        }}
        rowActions={(customer) => [
          {
            label: "Send statement",
            icon: <Send aria-hidden="true" />,
            onSelect: () =>
              toast.success("Statement sent", { description: `To ${customer.email}` }),
          },
          customer.status === "archived"
            ? {
                label: "Restore",
                icon: <ArchiveRestore aria-hidden="true" />,
                onSelect: () => archive([customer], "active"),
              }
            : {
                label: "Archive",
                icon: <Archive aria-hidden="true" />,
                onSelect: () => archive([customer], "archived"),
              },
        ]}
        bulkActions={(chosen, clear) => (
          <Button
            size="sm"
            variant="outline"
            startIcon={<Archive />}
            onClick={() => {
              archive(chosen, "archived");
              toast.success(`${chosen.length} customers archived`);
              clear();
            }}
          >
            Archive
          </Button>
        )}
        locale="en-GB"
      />
    </LinkProvider>
  );
}
