import { useState } from "react";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import { merchantNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

function MerchantChangePasswordPage() {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", nextPassword: "", confirmPassword: "" });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (form.nextPassword !== form.confirmPassword) {
      setStatus({ type: "error", message: "New password and confirmation must match." });
      return;
    }
    setLoading(true);
    setStatus(null);
    try {
      const response = await changePassword(form.currentPassword, form.nextPassword);
      setStatus({ type: "success", message: response.data.message });
      setForm({ currentPassword: "", nextPassword: "", confirmPassword: "" });
    } catch (error) {
      setStatus({ type: "error", message: error.response?.data?.message ?? "Unable to update password." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="merchant" title="Change Password" description="Update merchant login credentials securely." navItems={merchantNav}>
      <div className="panel-surface max-w-2xl p-6">
        <form className="space-y-5" onSubmit={onSubmit}>
          <FormField label="Current Password" id="currentPassword" type="password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
          <FormField label="New Password" id="nextPassword" type="password" value={form.nextPassword} onChange={(e) => setForm({ ...form, nextPassword: e.target.value })} />
          <FormField label="Confirm New Password" id="confirmPassword" type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          {status ? <AlertBanner variant={status.type}>{status.message}</AlertBanner> : null}
          <button type="submit" className="primary-btn w-full sm:w-auto" disabled={loading}>
            {loading ? <LoadingSpinner label="Updating..." /> : "Update Password"}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default MerchantChangePasswordPage;
