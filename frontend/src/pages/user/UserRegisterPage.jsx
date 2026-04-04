import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../../api/api";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import AuthLayout from "../../layouts/AuthLayout";

const initialForm = { name: "", phone: "", email: "", password: "", terms: false };

function UserRegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (!/^\d{10}$/.test(form.phone)) nextErrors.phone = "Enter a valid 10-digit phone number.";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Enter a valid email.";
    if (form.password.length < 6) nextErrors.password = "Password must be at least 6 characters.";
    if (!form.terms) nextErrors.terms = "You must accept the terms.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setFeedback(null);
    try {
      await registerUser(form);
      setFeedback({ type: "success", message: "Registration successful. You can sign in now." });
      setTimeout(() => navigate("/user/login"), 800);
    } catch (error) {
      setFeedback({ type: "error", message: error.response?.data?.message ?? "Registration failed." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      badge="User registration"
      title="Create your secure wallet account"
      description="Onboard as a payment user with phone-based login and biometric-ready wallet access."
      aside={
        <p className="text-sm text-slate-300">
          Already registered?{" "}
          <Link to="/user/login" className="font-semibold text-cyan-300">
            Sign in here
          </Link>
        </p>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <FormField label="Name" id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
        <FormField label="Phone Number" id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
        <FormField label="Email (optional)" id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <FormField label="Password" id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
        <label className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={form.terms}
            onChange={(e) => setForm({ ...form, terms: e.target.checked })}
            className="mt-1 h-4 w-4 rounded border-white/20 bg-slate-950"
          />
          <span>I agree to the Terms & Conditions and consent to secure biometric payment processing.</span>
        </label>
        {errors.terms ? <p className="text-sm text-rose-300">{errors.terms}</p> : null}
        <AlertBanner variant="info">After registration, fingerprint can be registered from the dashboard UI.</AlertBanner>
        {feedback ? <AlertBanner variant={feedback.type}>{feedback.message}</AlertBanner> : null}
        <button type="submit" className="primary-btn w-full" disabled={loading}>
          {loading ? <LoadingSpinner label="Registering..." /> : "Register"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default UserRegisterPage;
