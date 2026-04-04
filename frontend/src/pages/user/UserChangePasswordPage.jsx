import { useState } from "react";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import { userNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

function UserChangePasswordPage() {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", nextPassword: "", confirmPassword: "" });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (form.nextPassword.length < 6) {
      setStatus({ type: "error", message: "New password must be at least 6 characters." });
      return;
    }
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
      setStatus({ type: "error", message: error.response?.data?.message ?? "Password update failed." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="user" title="Change Password" description="Rotate your user password securely." navItems={userNav}>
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

export default UserChangePasswordPage;
