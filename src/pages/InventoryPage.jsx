import { z } from "zod";
import { Badge } from "../components/ui/Badge.jsx";
import { ResourcePage } from "../components/modules/ResourcePage.jsx";

const schema = z.object({
  sku: z.string().min(2, "SKU is required"),
  name: z.string().min(2, "Product name is required"),
  category: z.string().optional(),
  stockQuantity: z.coerce.number().nonnegative(),
  reorderLevel: z.coerce.number().nonnegative(),
  costPrice: z.coerce.number().nonnegative(),
  sellingPrice: z.coerce.number().nonnegative(),
  supplier: z.string().optional(),
});

const defaultValues = {
  sku: "",
  name: "",
  category: "",
  stockQuantity: 0,
  reorderLevel: 0,
  costPrice: 0,
  sellingPrice: 0,
  supplier: "",
};

const fields = [
  { name: "sku", label: "SKU" },
  { name: "name", label: "Product Name" },
  { name: "category", label: "Category" },
  { name: "stockQuantity", label: "Stock Quantity", type: "number", min: 0 },
  { name: "reorderLevel", label: "Reorder Level", type: "number", min: 0 },
  { name: "costPrice", label: "Cost Price", type: "number", min: 0 },
  { name: "sellingPrice", label: "Selling Price", type: "number", min: 0 },
  { name: "supplier", label: "Supplier" },
];

const columns = [
  { accessorKey: "sku", header: "SKU" },
  { accessorKey: "name", header: "Product" },
  { accessorKey: "category", header: "Category" },
  {
    accessorKey: "stockQuantity",
    header: "Stock",
    cell: ({ row, getValue }) => {
      const stock = Number(getValue() || 0);
      const reorder = Number(row.original.reorderLevel || 0);
      return <Badge tone={stock <= reorder ? "danger" : "success"}>{stock}</Badge>;
    },
  },
  { accessorKey: "reorderLevel", header: "Reorder" },
  {
    accessorKey: "sellingPrice",
    header: "Price",
    cell: ({ getValue }) => `$${Number(getValue() || 0).toLocaleString()}`,
  },
  { accessorKey: "supplier", header: "Supplier" },
];

export function InventoryPage() {
  return (
    <ResourcePage
      title="Inventory Control"
      eyebrow="Stock and warehouse operations"
      description="Manage products, stock levels, reorder alerts, suppliers, costs, and selling prices."
      resource="inventory"
      endpoint="/inventory/items"
      queryKey="inventory-items"
      schema={schema}
      defaultValues={defaultValues}
      fields={fields}
      columns={columns}
      metrics={[
        {
          label: "Low Stock",
          value: (items) =>
            items.filter((item) => Number(item.stockQuantity || 0) <= Number(item.reorderLevel || 0)).length,
        },
      ]}
    />
  );
}
