import { z } from "zod";
import { Badge } from "../components/ui/Badge.jsx";
import { ResourcePage } from "../components/modules/ResourcePage.jsx";

const schema = z.object({
  name: z.string().min(2, "Deal name is required"),
  company: z.string().min(2, "Company is required"),
  source: z.string().min(2, "Source is required"),
  stage: z.enum(["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]),
  owner: z.string().optional(),
  value: z.coerce.number().nonnegative(),
  nextAction: z.string().optional(),
  notes: z.string().optional(),
});

const defaultValues = {
  name: "",
  company: "",
  source: "Website",
  stage: "New",
  owner: "",
  value: 0,
  nextAction: "",
  notes: "",
};

const fields = [
  { name: "name", label: "Deal Name" },
  { name: "company", label: "Company" },
  { name: "source", label: "Lead Source" },
  {
    name: "stage",
    label: "Pipeline Stage",
    type: "select",
    options: ["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"],
  },
  { name: "owner", label: "Owner" },
  { name: "value", label: "Deal Value", type: "number", min: 0 },
  { name: "nextAction", label: "Next Action" },
  { name: "notes", label: "Notes" },
];

const columns = [
  { accessorKey: "name", header: "Deal" },
  { accessorKey: "company", header: "Company" },
  {
    accessorKey: "stage",
    header: "Stage",
    cell: ({ getValue }) => <Badge>{getValue()}</Badge>,
  },
  { accessorKey: "owner", header: "Owner" },
  {
    accessorKey: "value",
    header: "Value",
    cell: ({ getValue }) => `$${Number(getValue() || 0).toLocaleString()}`,
  },
  { accessorKey: "nextAction", header: "Next Action" },
];

export function CRMPage() {
  return (
    <ResourcePage
      title="CRM Pipeline"
      eyebrow="Customer relationship management"
      description="Manage leads, ownership, deal stages, follow-ups, and pipeline value."
      resource="crm"
      endpoint="/crm/leads"
      queryKey="crm-leads"
      schema={schema}
      defaultValues={defaultValues}
      fields={fields}
      columns={columns}
      metrics={[
        {
          label: "Pipeline",
          value: (items) => `$${items.reduce((total, item) => total + Number(item.value || 0), 0).toLocaleString()}`,
        },
      ]}
    />
  );
}
