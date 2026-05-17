import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, RefreshCw, Trash2, Pencil } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { DataTable } from "../data/DataTable.jsx";
import { Badge } from "../ui/Badge.jsx";
import { Button } from "../ui/Button.jsx";
import { Field } from "../ui/Field.jsx";
import { Modal } from "../ui/Modal.jsx";
import { hasPermission } from "../../lib/permissions.js";
import { useAuthStore } from "../../store/auth-store.js";
import { useCrudResource } from "../../hooks/useCrudResource.js";

function inputValue(field, value) {
  if (field.type === "number") {
    return value === undefined || value === null ? "" : Number(value);
  }

  return value ?? "";
}

export function ResourcePage({
  title,
  eyebrow,
  description,
  resource,
  endpoint,
  queryKey,
  schema,
  defaultValues,
  fields,
  columns,
  metrics = [],
}) {
  const permissions = useAuthStore((state) => state.permissions);
  const canCreate = hasPermission(permissions, resource, "create");
  const canUpdate = hasPermission(permissions, resource, "update");
  const canDelete = hasPermission(permissions, resource, "delete");
  const resourceState = useCrudResource({ key: queryKey, endpoint });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  useEffect(() => {
    if (editing) {
      form.reset(
        fields.reduce(
          (next, field) => ({
            ...next,
            [field.name]: inputValue(field, editing[field.name]),
          }),
          {},
        ),
      );
    } else {
      form.reset(defaultValues);
    }
  }, [defaultValues, editing, fields, form]);

  function openCreate() {
    setEditing(null);
    setError("");
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setError("");
    setModalOpen(true);
  }

  async function submit(values) {
    setError("");

    try {
      if (editing) {
        await resourceState.update.mutateAsync({ id: editing._id, payload: values });
      } else {
        await resourceState.create.mutateAsync(values);
      }
      setModalOpen(false);
      setEditing(null);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function remove(item) {
    setError("");

    try {
      await resourceState.remove.mutateAsync(item._id);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const tableColumns = useMemo(
    () => [
      ...columns,
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="row-actions">
            {canUpdate ? (
              <Button size="sm" variant="secondary" onClick={() => openEdit(row.original)}>
                <Pencil size={14} />
                Edit
              </Button>
            ) : null}
            {canDelete ? (
              <Button size="sm" variant="danger" onClick={() => remove(row.original)}>
                <Trash2 size={14} />
                Delete
              </Button>
            ) : null}
            {!canUpdate && !canDelete ? <span className="muted">View only</span> : null}
          </div>
        ),
      },
    ],
    [canDelete, canUpdate, columns],
  );

  return (
    <div className="page">
      <section className="module-hero">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
          <p className="muted">{description}</p>
        </div>
        <div className="module-stats">
          <span>
            <strong>{resourceState.items.length}</strong>
            Records
          </span>
          {metrics.map((metric) => (
            <span key={metric.label}>
              <strong>{metric.value(resourceState.items)}</strong>
              {metric.label}
            </span>
          ))}
        </div>
      </section>

      <section className="panel records-panel">
        <div className="section-header">
          <div>
            <h3>Workspace</h3>
            <p className="muted">
              <Badge tone="success">{resource}.read</Badge>
              {canCreate ? <Badge>{resource}.create</Badge> : null}
              {canUpdate ? <Badge>{resource}.update</Badge> : null}
              {canDelete ? <Badge tone="danger">{resource}.delete</Badge> : null}
            </p>
          </div>
          <div className="row-actions">
            <Button variant="secondary" onClick={() => resourceState.refetch()}>
              <RefreshCw size={16} />
              Refresh
            </Button>
            {canCreate ? (
              <Button onClick={openCreate}>
                <Plus size={16} />
                New
              </Button>
            ) : null}
          </div>
        </div>

        {resourceState.isLoading ? <div className="empty-state">Loading records...</div> : null}
        {resourceState.error || error ? (
          <p className="error-text">{resourceState.error?.message || error}</p>
        ) : null}
        {!resourceState.isLoading ? (
          <DataTable columns={tableColumns} data={resourceState.items} searchPlaceholder={`Search ${title}`} />
        ) : null}
      </section>

      <Modal
        open={modalOpen}
        title={editing ? `Edit ${title}` : `New ${title}`}
        onClose={() => setModalOpen(false)}
      >
        <form className="record-form" onSubmit={form.handleSubmit(submit)}>
          {fields.map((field) => (
            <Field key={field.name} label={field.label} error={form.formState.errors[field.name]}>
              {field.type === "select" ? (
                <select {...form.register(field.name)}>
                  {field.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input type={field.type || "text"} min={field.min} {...form.register(field.name)} />
              )}
            </Field>
          ))}
          {error ? <p className="error-text">{error}</p> : null}
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={resourceState.saving}>
              {resourceState.saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
