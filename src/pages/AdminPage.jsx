import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, Pencil, Plus, Trash2, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DataTable } from "../components/data/DataTable.jsx";
import { Badge } from "../components/ui/Badge.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Field } from "../components/ui/Field.jsx";
import { Modal } from "../components/ui/Modal.jsx";
import { apiClient } from "../lib/api.js";
import { hasPermission } from "../lib/permissions.js";
import { useAuthStore } from "../store/auth-store.js";

const schema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  password: z.string().optional(),
  status: z.enum(["Active", "Disabled", "Pending"]),
  roleIds: z.array(z.string()).min(1, "Assign at least one role"),
});

const defaultValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "password123",
  status: "Active",
  roleIds: [],
};

function roleNames(user) {
  return user.roles?.map((role) => role.name).join(", ") || "No role";
}

export function AdminPage() {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const permissions = useAuthStore((state) => state.permissions);
  const canCreate = hasPermission(permissions, "admin", "create");
  const canUpdate = hasPermission(permissions, "admin", "update");
  const canDelete = hasPermission(permissions, "admin", "delete");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const rolesQuery = useQuery({
    queryKey: ["admin-roles"],
    queryFn: async () => (await apiClient.get("/admin/roles")).data.roles,
  });
  const usersQuery = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => (await apiClient.get("/admin/users")).data.users,
  });

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  useEffect(() => {
    if (editing) {
      form.reset({
        firstName: editing.firstName || editing.name?.split(" ")[0] || "",
        lastName: editing.lastName || editing.name?.split(" ").slice(1).join(" ") || "User",
        email: editing.email,
        phone: editing.phone || "",
        password: "",
        status: editing.status || "Active",
        roleIds: editing.roles?.map((role) => role.id) || [],
      });
    } else {
      form.reset(defaultValues);
    }
  }, [editing, form]);

  const selectedRoleIds = form.watch("roleIds");
  const selectedPermissions = useMemo(
    () =>
      (rolesQuery.data || [])
        .filter((role) => selectedRoleIds.includes(role.id))
        .flatMap((role) => role.permissions)
        .filter((permission, index, all) => all.indexOf(permission) === index)
        .sort(),
    [rolesQuery.data, selectedRoleIds],
  );

  const saveUser = useMutation({
    mutationFn: async (values) => {
      if (editing) {
        return apiClient.put(`/admin/users/${editing.id}`, values);
      }
      return apiClient.post("/admin/users", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setOpen(false);
      setEditing(null);
    },
    onError: (requestError) => setError(requestError.message),
  });

  const deleteUser = useMutation({
    mutationFn: async (id) => apiClient.delete(`/admin/users/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
    onError: (requestError) => setError(requestError.message),
  });

  function startCreate() {
    setEditing(null);
    setError("");
    setOpen(true);
  }

  function startEdit(user) {
    setEditing(user);
    setError("");
    setOpen(true);
  }

  function toggleRole(roleId) {
    const current = form.getValues("roleIds");
    form.setValue(
      "roleIds",
      current.includes(roleId) ? current.filter((id) => id !== roleId) : [...current, roleId],
      { shouldValidate: true },
    );
  }

  const columns = [
    {
      accessorKey: "name",
      header: "User",
      cell: ({ row }) => (
        <div>
          <strong>{row.original.name}</strong>
          <br />
          <span className="muted">{row.original.email}</span>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ getValue }) => <Badge tone={getValue() === "Active" ? "success" : "danger"}>{getValue()}</Badge>,
    },
    { id: "roles", header: "Roles", cell: ({ row }) => roleNames(row.original) },
    {
      id: "permissions",
      header: "Permission Groups",
      cell: ({ row }) => row.original.permissions?.map((permission) => permission.resource).join(", ") || "None",
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="row-actions">
          {canUpdate ? (
            <Button size="sm" variant="secondary" onClick={() => startEdit(row.original)}>
              <Pencil size={14} />
              Edit
            </Button>
          ) : null}
          {canDelete && row.original.id !== currentUser?.id ? (
            <Button size="sm" variant="danger" onClick={() => deleteUser.mutate(row.original.id)}>
              <Trash2 size={14} />
              Delete
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <section className="module-hero">
        <div>
          <p className="eyebrow">Identity & access management</p>
          <h2>Users, Roles & Permissions</h2>
          <p className="muted">Create employee logins, assign roles, and control what each person can do.</p>
        </div>
        <div className="module-stats">
          <span>
            <strong>{usersQuery.data?.length || 0}</strong>
            Users
          </span>
          <span>
            <strong>{rolesQuery.data?.length || 0}</strong>
            Roles
          </span>
        </div>
      </section>

      <section className="panel records-panel">
        <div className="section-header">
          <div>
            <h3>Employee Accounts</h3>
            <p className="muted">
              <ShieldCheck size={16} /> Backend-enforced RBAC
            </p>
          </div>
          <div className="row-actions">
            <Button
              variant="secondary"
              onClick={() => {
                usersQuery.refetch();
                rolesQuery.refetch();
              }}
            >
              <RefreshCw size={16} />
              Refresh
            </Button>
            {canCreate ? (
              <Button onClick={startCreate}>
                <Plus size={16} />
                New User
              </Button>
            ) : null}
          </div>
        </div>

        {usersQuery.error || rolesQuery.error || error ? (
          <p className="error-text">{usersQuery.error?.message || rolesQuery.error?.message || error}</p>
        ) : null}
        {usersQuery.isLoading ? <div className="empty-state">Loading users...</div> : null}
        {!usersQuery.isLoading ? <DataTable columns={columns} data={usersQuery.data || []} /> : null}
      </section>

      <Modal open={open} title={editing ? "Edit User" : "Create User"} onClose={() => setOpen(false)}>
        <form className="record-form" onSubmit={form.handleSubmit((values) => saveUser.mutate(values))}>
          <Field label="First Name" error={form.formState.errors.firstName}>
            <input {...form.register("firstName")} />
          </Field>
          <Field label="Last Name" error={form.formState.errors.lastName}>
            <input {...form.register("lastName")} />
          </Field>
          <Field label="Email" error={form.formState.errors.email}>
            <input type="email" {...form.register("email")} />
          </Field>
          <Field label="Phone" error={form.formState.errors.phone}>
            <input {...form.register("phone")} />
          </Field>
          <Field label="Password" error={form.formState.errors.password}>
            <input type="password" placeholder={editing ? "Leave blank to keep current password" : ""} {...form.register("password")} />
          </Field>
          <Field label="Status" error={form.formState.errors.status}>
            <select {...form.register("status")}>
              <option value="Active">Active</option>
              <option value="Disabled">Disabled</option>
              <option value="Pending">Pending</option>
            </select>
          </Field>

          <div className="role-picker">
            <p className="muted">Roles</p>
            {(rolesQuery.data || []).map((role) => (
              <label className="checkbox-row" key={role.id}>
                <input
                  type="checkbox"
                  checked={selectedRoleIds.includes(role.id)}
                  onChange={() => toggleRole(role.id)}
                />
                <span>{role.name}</span>
              </label>
            ))}
            {form.formState.errors.roleIds ? <small>{form.formState.errors.roleIds.message}</small> : null}
          </div>

          <div className="permission-preview">
            {selectedPermissions.map((permission) => (
              <Badge key={permission}>{permission}</Badge>
            ))}
          </div>

          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveUser.isPending}>
              {saveUser.isPending ? "Saving..." : "Save User"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
