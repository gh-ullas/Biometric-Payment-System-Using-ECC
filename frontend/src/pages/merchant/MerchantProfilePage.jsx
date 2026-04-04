import { useEffect, useState } from "react";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import { merchantNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

function MerchantProfilePage() {
  const { session, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm({
      name: session.profile?.name ?? "",
      phone: session.profile?.phone ?? "",
      email: session.profile?.email ?? "",
    });
  }, [session.profile]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      await updateProfile(form);
      setStatus({ type: "success", message: "Merchant profile updated successfully." });
    } catch (error) {
      setStatus({ type: "error", message: error.response?.data?.message ?? "Unable to update merchant profile." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="merchant" title="Merchant Profile" description="Keep merchant contact details up to date." navItems={merchantNav}>
      <div className="panel-surface max-w-3xl p-6">
        <form className="space-y-5" onSubmit={onSubmit}>
          <FormField label="Merchant Name" id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <FormField label="Phone Number" id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <FormField label="Email" id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {status ? <AlertBanner variant={status.type}>{status.message}</AlertBanner> : null}
          <button type="submit" className="primary-btn w-full sm:w-auto" disabled={loading}>
            {loading ? <LoadingSpinner label="Saving..." /> : "Save Changes"}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default MerchantProfilePage;
