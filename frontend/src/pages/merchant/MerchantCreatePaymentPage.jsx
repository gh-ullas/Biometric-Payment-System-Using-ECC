import { useState, useEffect, useRef } from "react";
import { Fingerprint, CheckCircle2, XCircle, Loader2, CreditCard } from "lucide-react";
import AlertBanner from "../../components/AlertBanner";
import FormField from "../../components/FormField";
import LoadingSpinner from "../../components/LoadingSpinner";
import { merchantNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { createPaymentTask, getDeviceTaskStatus } from "../../api/api";

function MerchantCreatePaymentPage() {
  const { session, refreshProfile } = useAuth();
  const [form, setForm] = useState({ customerPhone: "", amount: "" });

  // 0=form, 1=waiting for finger, 2=success, 3=error
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [taskId, setTaskId] = useState(null);
  const pollingRef = useRef(null);

  // Poll for payment completion
  useEffect(() => {
    if (!taskId || step !== 1) return;

    pollingRef.current = setInterval(async () => {
      try {
        const res = await getDeviceTaskStatus(taskId);
        const taskStatus = res.data.status;

        if (taskStatus === "COMPLETED") {
          clearInterval(pollingRef.current);
          await refreshProfile();
          setStep(2);
        } else if (taskStatus === "FAILED") {
          clearInterval(pollingRef.current);
          setStep(3);
          setStatus({ type: "error", message: "Payment timed out or failed. Customer did not authenticate." });
        }
      } catch (err) {
        clearInterval(pollingRef.current);
        setStep(3);
        setStatus({ type: "error", message: "Connection error." });
      }
    }, 2000);

    return () => clearInterval(pollingRef.current);
  }, [taskId, step, refreshProfile]);

  const onSubmit = async (event) => {
    event.preventDefault();

    if (!/^\d{10}$/.test(form.customerPhone)) {
      setStatus({ type: "error", message: "Enter a valid 10-digit customer phone number." });
      return;
    }
    if (Number(form.amount) < 1 || Number(form.amount) > 5000) {
      setStatus({ type: "error", message: "Amount must be between ₹1 and ₹5000." });
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const response = await createPaymentTask(
        form.customerPhone,
        session.profile?.id,
        Number(form.amount)
      );
      setTaskId(response.data.taskId);
      setStep(1);
    } catch (error) {
      setStatus({ type: "error", message: error.response?.data?.error ?? "Failed to create payment." });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(0);
    setForm({ customerPhone: "", amount: "" });
    setStatus(null);
    setTaskId(null);
  };

  return (
    <DashboardLayout role="merchant" title="Generate Payment" description="Create a biometric payment request for a customer." navItems={merchantNav}>

      {/* STEP 0: Form */}
      {step === 0 && (
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <form className="panel-surface space-y-5 p-6" onSubmit={onSubmit}>
            <FormField
              label="Customer Phone Number"
              id="customerPhone"
              value={form.customerPhone}
              onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              placeholder="Enter 10-digit phone"
            />
            <FormField
              label="Amount (₹)"
              id="amount"
              type="number"
              min="1"
              max="5000"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="1 - 5000"
            />
            {status ? <AlertBanner variant={status.type}>{status.message}</AlertBanner> : null}
            <button type="submit" className="primary-btn w-full" disabled={loading}>
              {loading ? <LoadingSpinner label="Creating..." /> : "Start Payment"}
            </button>
          </form>
          <div className="panel-surface p-6">
            <h2 className="text-2xl font-black">How It Works</h2>
            <div className="mt-5 space-y-4 text-sm text-slate-300">
              <div className="subtle-card flex items-start gap-3 p-4">
                <CreditCard className="mt-0.5 h-5 w-5 text-indigo-300" />
                Enter the customer's phone and the payment amount.
              </div>
              <div className="subtle-card flex items-start gap-3 p-4">
                <Fingerprint className="mt-0.5 h-5 w-5 text-cyan-300" />
                The ESP32 device receives the payment task and waits for fingerprint.
              </div>
              <div className="subtle-card flex items-start gap-3 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-300" />
                Customer authenticates → payment is processed → wallets updated.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 1: Waiting for fingerprint */}
      {step === 1 && (
        <div className="flex flex-col items-center justify-center p-10 min-h-[400px]">
          <div className="text-center w-full max-w-sm space-y-6 flex flex-col items-center">
            <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-cyan-500/20 animate-ping" />
              <div className="absolute inset-2 rounded-full bg-cyan-500/30 animate-pulse" />
              <Fingerprint className="h-16 w-16 text-cyan-400 relative z-10 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-white mt-6">Waiting for Authentication</h2>
            <p className="text-cyan-400 font-medium">
              Ask customer to place finger on the device.
            </p>
            <p className="text-slate-400 text-lg">
              Amount: <strong className="text-white">₹{form.amount}</strong>
            </p>
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              Waiting for ESP32 confirmation...
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Success */}
      {step === 2 && (
        <div className="flex flex-col items-center justify-center p-10 min-h-[400px]">
          <div className="text-center w-full max-w-sm space-y-6 flex flex-col items-center">
            <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-green-500/20">
              <CheckCircle2 className="h-20 w-20 text-green-400 animate-bounce" />
            </div>
            <h2 className="text-3xl font-bold text-white mt-6">Payment Successful!</h2>
            <p className="text-green-400 text-lg">
              ₹{form.amount} received from {form.customerPhone}
            </p>
            <button onClick={resetForm} className="mt-4 primary-btn px-8 py-3">
              New Payment
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Error */}
      {step === 3 && (
        <div className="flex flex-col items-center justify-center p-10 min-h-[400px]">
          <div className="text-center w-full max-w-sm space-y-6 flex flex-col items-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-red-500/20">
              <XCircle className="h-12 w-12 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mt-6">Payment Failed</h2>
            <p className="text-red-400">{status?.message || "Unknown error"}</p>
            <button onClick={resetForm} className="mt-4 rounded-xl border border-slate-600 px-6 py-3 text-white hover:bg-slate-800">
              Try Again
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default MerchantCreatePaymentPage;
