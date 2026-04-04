import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useAuth } from "../../context/AuthContext";
import AuthLayout from "../../layouts/AuthLayout";

function UserLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login("user", form);
      navigate(location.state?.from?.pathname ?? "/user/dashboard", { replace: true });
    } catch (submitError) {
      setError(submitError.response?.data?.message ?? "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="User login"
      title="Welcome back"
      description="Sign in with your phone number to manage your secure biometric wallet."
      aside={
        <p className="text-sm text-slate-300">
          New here?{" "}
          <Link to="/user/register" className="font-semibold text-cyan-300">
            Create a user account
          </Link>
        </p>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <FormField label="Phone Number" id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <FormField label="Password" id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error ? <AlertBanner variant="error">{error}</AlertBanner> : null}
        <button type="submit" className="primary-btn w-full" disabled={loading}>
          {loading ? <LoadingSpinner label="Signing in..." /> : "Login"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default UserLoginPage;
