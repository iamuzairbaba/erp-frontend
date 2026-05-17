import { z } from "zod";
import { Badge } from "../components/ui/Badge.jsx";
import { ResourcePage } from "../components/modules/ResourcePage.jsx";

const schema = z.object({
  employeeCode: z.string().optional(),
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  department: z.string().optional(),
  designation: z.string().optional(),
  status: z.enum(["Active", "On Leave", "Inactive"]),
  salary: z.coerce.number().nonnegative(),
});

const defaultValues = {
  employeeCode: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  status: "Active",
  salary: 0,
};

const fields = [
  { name: "employeeCode", label: "Employee Code" },
  { name: "firstName", label: "First Name" },
  { name: "lastName", label: "Last Name" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Phone" },
  { name: "department", label: "Department" },
  { name: "designation", label: "Designation" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: ["Active", "On Leave", "Inactive"],
  },
  { name: "salary", label: "Salary", type: "number", min: 0 },
];

const columns = [
  { accessorKey: "employeeCode", header: "Code" },
  { accessorKey: "name", header: "Employee" },
  { accessorKey: "email", header: "Email" },
  { accessorKey: "department", header: "Department" },
  { accessorKey: "designation", header: "Designation" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ getValue }) => <Badge tone={getValue() === "Active" ? "success" : "neutral"}>{getValue()}</Badge>,
  },
  {
    accessorKey: "salary",
    header: "Salary",
    cell: ({ getValue }) => `$${Number(getValue() || 0).toLocaleString()}`,
  },
];

export function HRMPage() {
  return (
    <ResourcePage
      title="HRM Employees"
      eyebrow="Human resource management"
      description="Manage employee profiles, departments, designations, status, and compensation."
      resource="hrm"
      endpoint="/hrm/employees"
      queryKey="hrm-employees"
      schema={schema}
      defaultValues={defaultValues}
      fields={fields}
      columns={columns}
      metrics={[
        {
          label: "Active",
          value: (items) => items.filter((item) => item.status === "Active").length,
        },
      ]}
    />
  );
}
