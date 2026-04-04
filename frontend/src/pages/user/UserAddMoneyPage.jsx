import { CheckCircle2, IndianRupee, ShieldCheck, XCircle } from "lucide-react";
import { useState } from "react";
import { createRazorpayOrder, verifyRazorpayPayment } from "../../api/api";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import { userNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

function UserAddMoneyPage() {
  const { session, refreshProfile } = useAuth();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handlePayment = async (event) => {
    event.preventDefault();
    const numericAmount = Number(amount);

    // Client-side validation
    if (numericAmount < 1 || numericAmount > 5000) {
      setStatus({ type: "error", message: "Amount must be between ₹1 and ₹5000." });
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      // Step 1: Create Razorpay order from backend
      const orderResponse = await createRazorpayOrder(session.profile.id, numericAmount);
      const { orderId, currency } = orderResponse.data;

      // Step 2: Open Razorpay Checkout modal
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY || "rzp_test_placeholder",
        amount: numericAmount * 100, // paise
        currency: currency,
        name: "Biometric Payment System",
        description: "Wallet Top-Up",
        order_id: orderId,
        handler: async function (response) {
          // Step 3: On successful payment → verify with backend
          try {
            const verifyResponse = await verifyRazorpayPayment({
              userId: session.profile.id,
              amount: numericAmount,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            await refreshProfile();
            setStatus({
              type: "success",
              message: `₹${numericAmount} added successfully! New balance: ₹${verifyResponse.data.walletBalance}`,
            });
            setAmount("");
          } catch (verifyError) {
            setStatus({
              type: "error",
              message: verifyError.response?.data?.error ?? "Payment verification failed.",
            });
          }
          setLoading(false);
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            setStatus({ type: "error", message: "Payment was cancelled." });
          },
        },
        prefill: {
          contact: session.profile.phone || "",
        },
        theme: {
          color: "#6366f1",
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", function (response) {
        setLoading(false);
        setStatus({
          type: "error",
          message: `Payment failed: ${response.error.description}`,
        });
      });
      razorpay.open();
    } catch (error) {
      setLoading(false);
      setStatus({
        type: "error",
        message: error.response?.data?.error ?? "Failed to create payment order.",
      });
    }
  };

  return (
    <DashboardLayout role="user" title="Add Money" description="Wallet top-up via Razorpay (₹5000 cap)." navItems={userNav}>
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <form className="panel-surface p-6 space-y-5" onSubmit={handlePayment}>
          <FormField
            label="Amount (₹)"
            id="amount"
            type="number"
            min="1"
            max="5000"
            placeholder="Enter amount (1 – 5000)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          {status ? <AlertBanner variant={status.type}>{status.message}</AlertBanner> : null}
          <button type="submit" className="primary-btn w-full" disabled={loading}>
            {loading ? <LoadingSpinner label="Processing..." /> : "Pay with Razorpay"}
          </button>
        </form>
        <div className="panel-surface p-6">
          <h2 className="text-2xl font-black">How It Works</h2>
          <div className="mt-6 space-y-4 text-sm text-slate-300">
            <div className="subtle-card flex items-start gap-3 p-4">
              <IndianRupee className="mt-0.5 h-5 w-5 text-indigo-300" />
              Enter an amount between ₹1 and ₹5000 to top up your wallet.
            </div>
            <div className="subtle-card flex items-start gap-3 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-300" />
              Payment is verified server-side using HMAC-SHA256 signature check.
            </div>
            <div className="subtle-card flex items-start gap-3 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-300" />
              On success, your wallet balance and transaction history update instantly.
            </div>
            <div className="subtle-card flex items-start gap-3 p-4">
              <XCircle className="mt-0.5 h-5 w-5 text-rose-300" />
              If payment fails or is cancelled, no money is deducted.
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default UserAddMoneyPage;
