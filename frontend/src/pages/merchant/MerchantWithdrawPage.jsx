import { useState } from "react";
import { withdrawMoney } from "../../api/api";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import { merchantNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

function MerchantWithdrawPage() {
  const { session } = useAuth();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      await withdrawMoney(amount, session.token);
      setStatus({ type: "warning", message: "Pending approval" });
      setAmount("");
    } catch (error) {
      setStatus({ type: "error", message: error.response?.data?.error ?? "Unable to create withdraw request." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="merchant" title="Withdraw" description="Request settlement to your merchant account." navItems={merchantNav}>
      <div className="panel-surface max-w-2xl p-6">
        <form className="space-y-5" onSubmit={onSubmit}>
          <FormField label="Amount" id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <AlertBanner variant="info">Merchant withdrawals are queued for admin approval.</AlertBanner>
          {status ? <AlertBanner variant={status.type}>{status.message}</AlertBanner> : null}
          <button type="submit" className="primary-btn w-full sm:w-auto" disabled={loading}>
            {loading ? <LoadingSpinner label="Submitting..." /> : "Submit Withdraw Request"}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default MerchantWithdrawPage;
