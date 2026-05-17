import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button } from "../components/ui/Button.jsx";
import { Field } from "../components/ui/Field.jsx";
import { apiClient } from "../lib/api.js";
import { getTenantFromHostname } from "../lib/tenant.js";
import { useAuthStore } from "../store/auth-store.js";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password is required"),
});

const demoAccounts = [
  { label: "Admin", email: "admin@tenant1.com" },
  { label: "Sales", email: "sales@tenant1.com" },
  { label: "Warehouse", email: "warehouse@tenant1.com" },
  { label: "HR", email: "hr@tenant1.com" },
];

export function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const tenant = getTenantFromHostname() || "tenant1";
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "admin@tenant1.com",
      password: "password123",
    },
  });

  async function submit(values) {
    try {
      const response = await apiClient.post("/auth/login", values);
      setSession(response.data);
      navigate("/");
    } catch (requestError) {
      form.setError("root", { message: requestError.message });
    }
  }

  return (
    <div className="login-page">
      <section className="login-panel">
        <div className="brand-block">
          <span className="brand-mark">CE</span>
          <div>
            <p className="eyebrow">Tenant workspace</p>
            <h1>{tenant}.myerp.com</h1>
          </div>
        </div>
        <p className="muted">Secure multi-tenant ERP access with dynamic roles and backend-enforced permissions.</p>

        <form className="login-form" onSubmit={form.handleSubmit(submit)}>
          <Field label="Email" error={form.formState.errors.email}>
            <input type="email" {...form.register("email")} />
          </Field>
          <Field label="Password" error={form.formState.errors.password}>
            <input type="password" {...form.register("password")} />
          </Field>
          {form.formState.errors.root ? <p className="error-text">{form.formState.errors.root.message}</p> : null}
          <Button type="submit" disabled={form.formState.isSubmitting}>
            <ShieldCheck size={16} />
            {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="demo-accounts">
          <p className="muted">Demo accounts use password123</p>
          {demoAccounts.map((account) => (
            <Button
              key={account.email}
              size="sm"
              variant="secondary"
              onClick={() => {
                form.setValue("email", account.email);
                form.setValue("password", "password123");
              }}
            >
              {account.label}
            </Button>
          ))}
        </div>
      </section>
    </div>
  );
}
