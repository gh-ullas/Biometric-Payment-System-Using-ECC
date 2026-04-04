import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useAuth } from "../../context/AuthContext";
import AuthLayout from "../../layouts/AuthLayout";

function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login("admin", form);
      navigate(location.state?.from?.pathname ?? "/admin/dashboard", { replace: true });
    } catch (submitError) {
      setError(submitError.response?.data?.message ?? "Admin login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="Admin login"
      title="Administrator access"
      description="Sign in with your admin credentials to access the control panel."
      aside={<AlertBanner variant="info">Admin accounts are configured by the system administrator.</AlertBanner>}
    >
      <form className="space-y-5" onSubmit={onSubmit}>
        <FormField label="Username" id="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        <FormField label="Password" id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error ? <AlertBanner variant="error">{error}</AlertBanner> : null}
        <button type="submit" className="primary-btn w-full" disabled={loading}>
          {loading ? <LoadingSpinner label="Signing in..." /> : "Login"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default AdminLoginPage;
