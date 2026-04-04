import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerMerchant } from "../../api/api";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import AuthLayout from "../../layouts/AuthLayout";

const initialForm = { name: "", phone: "", email: "", password: "", terms: false };

function MerchantRegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Merchant name is required.";
    if (!/^\d{10}$/.test(form.phone)) nextErrors.phone = "Enter a valid 10-digit phone number.";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Enter a valid email.";
    if (form.password.length < 6) nextErrors.password = "Password must be at least 6 characters.";
    if (!form.terms) nextErrors.terms = "You must accept the terms.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setFeedback(null);
    try {
      await registerMerchant(form);
      setFeedback({ type: "success", message: "Merchant registration successful. Please log in." });
      setTimeout(() => navigate("/merchant/login"), 800);
    } catch (error) {
      setFeedback({ type: "error", message: error.response?.data?.message ?? "Registration failed." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="Merchant registration"
      title="Create a merchant account"
      description="Set up a merchant wallet for biometric payment collection and settlement tracking."
      aside={
        <p className="text-sm text-slate-300">
          Already onboarded?{" "}
          <Link to="/merchant/login" className="font-semibold text-cyan-300">
            Merchant login
          </Link>
        </p>
      }
    >
      <form className="space-y-5" onSubmit={onSubmit}>
        <FormField label="Merchant Name" id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
        <FormField label="Phone Number" id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
        <FormField label="Email (optional)" id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <FormField label="Password" id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
        <label className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
          <input type="checkbox" checked={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.checked })} className="mt-1 h-4 w-4" />
          <span>I agree to the terms and merchant operating conditions.</span>
        </label>
        {errors.terms ? <p className="text-sm text-rose-300">{errors.terms}</p> : null}
        {feedback ? <AlertBanner variant={feedback.type}>{feedback.message}</AlertBanner> : null}
        <button type="submit" className="primary-btn w-full" disabled={loading}>
          {loading ? <LoadingSpinner label="Creating merchant..." /> : "Register"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default MerchantRegisterPage;
