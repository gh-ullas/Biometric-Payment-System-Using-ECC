import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useAuth } from "../../context/AuthContext";
import AuthLayout from "../../layouts/AuthLayout";

function MerchantLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login("merchant", form);
      navigate(location.state?.from?.pathname ?? "/merchant/dashboard", { replace: true });
    } catch (submitError) {
      setError(submitError.response?.data?.message ?? "Merchant login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="Merchant login"
      title="Merchant sign in"
      description="Access merchant payment generation, withdrawal requests, and settlements."
      aside={
        <p className="text-sm text-slate-300">
          Need a merchant account?{" "}
          <Link to="/merchant/register" className="font-semibold text-cyan-300">
            Register here
          </Link>
        </p>
      }
    >
      <form className="space-y-5" onSubmit={onSubmit}>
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

export default MerchantLoginPage;
