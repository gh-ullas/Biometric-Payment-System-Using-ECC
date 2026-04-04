import { useState } from "react";
import { withdrawMoney } from "../../api/api";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import { userNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

function UserWithdrawPage() {
  const { session } = useAuth();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (Number(amount) <= 0) {
      setStatus({ type: "error", message: "Enter a valid amount." });
      return;
    }

    setLoading(true);
    setStatus(null);
    try {
      await withdrawMoney(amount, session.token);
      setStatus({ type: "warning", message: "Pending approval" });
      setAmount("");
    } catch (error) {
      setStatus({ type: "error", message: error.response?.data?.message ?? "Unable to create request." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="user" title="Withdraw Money" description="Submit a withdrawal request for admin approval." navItems={userNav}>
      <div className="panel-surface max-w-2xl p-6">
        <form className="space-y-5" onSubmit={onSubmit}>
          <FormField label="Amount" id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <AlertBanner variant="info">This request is sent to admin and remains pending until approved or rejected.</AlertBanner>
          {status ? <AlertBanner variant={status.type}>{status.message}</AlertBanner> : null}
          <button type="submit" className="primary-btn w-full" disabled={loading}>
            {loading ? <LoadingSpinner label="Submitting..." /> : "Submit Withdrawal Request"}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default UserWithdrawPage;
