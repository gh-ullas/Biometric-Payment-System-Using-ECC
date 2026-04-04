import { Fingerprint, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { createEnrollTask, getDeviceTaskStatus } from "../../api/api";
import { userNav } from "../../components/navigation";

function UserFingerprintRegistrationPage() {
  const { session, refreshProfile } = useAuth();
  const navigate = useNavigate();

  // 0=idle, 1=waiting, 2=success, 3=error
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState("");
  const [taskId, setTaskId] = useState(null);
  const pollingRef = useRef(null);

  // Poll backend for task completion
  useEffect(() => {
    if (!taskId || step !== 1) return;

    pollingRef.current = setInterval(async () => {
      try {
        const res = await getDeviceTaskStatus(taskId);
        const status = res.data.status;

        if (status === "COMPLETED") {
          clearInterval(pollingRef.current);
          await refreshProfile();
          setStep(2);
          setMessage("Fingerprint registered successfully!");
          setTimeout(() => navigate("/user/dashboard"), 3000);
        } else if (status === "FAILED") {
          clearInterval(pollingRef.current);
          setStep(3);
          setMessage("Enrollment failed or timed out. Please try again.");
        }
        // IN_PROGRESS or PENDING → keep polling
      } catch (err) {
        clearInterval(pollingRef.current);
        setStep(3);
        setMessage("Connection error while checking status.");
      }
    }, 2000);

    return () => clearInterval(pollingRef.current);
  }, [taskId, step, refreshProfile, navigate]);

  const startEnrollment = async () => {
    setStep(1);
    setMessage("Waiting for you to place your finger on the device...");

    try {
      const res = await createEnrollTask(session.profile.phone);
      setTaskId(res.data.taskId);
    } catch (err) {
      setStep(3);
      setMessage(err.response?.data?.error || "Failed to start enrollment.");
    }
  };

  const isRegistered = session.profile?.fingerprintTemplateId != null;

  return (
    <DashboardLayout
      role="user"
      title="Fingerprint Registration"
      description="Link your biometric identity to your account securely."
      navItems={userNav}
    >
      <div className="flex flex-col items-center justify-center p-10 min-h-[500px]">

        {/* IDLE — Start button */}
        {step === 0 && !isRegistered && (
          <div className="text-center w-full max-w-sm space-y-8">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-cyan-900/40 border border-cyan-500/20">
              <Fingerprint className="h-12 w-12 text-cyan-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Register Your Fingerprint</h2>
            <p className="text-slate-300">
              Your fingerprint will be captured by the ESP32 device and linked to your phone number <strong>{session.profile?.phone}</strong>.
            </p>
            <button
              onClick={startEnrollment}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-6 py-4 font-bold text-white shadow-lg transition hover:from-cyan-500 hover:to-blue-500 hover:shadow-cyan-500/25"
            >
              Start Enrollment
            </button>
          </div>
        )}

        {/* ALREADY REGISTERED */}
        {step === 0 && isRegistered && (
          <div className="text-center w-full max-w-sm space-y-6 flex flex-col items-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-500/20">
              <CheckCircle2 className="h-12 w-12 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mt-6">Fingerprint already registered</h2>
            <p className="text-slate-300 font-medium">Your biometric identity is already linked successfully.</p>
            <p className="text-slate-400 text-sm">Template ID: {session.profile?.fingerprintTemplateId}</p>
          </div>
        )}

        {/* WAITING — Scanning animation + polling */}
        {step === 1 && (
          <div className="text-center w-full max-w-sm space-y-6 flex flex-col items-center">
            <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-cyan-500/20 animate-ping" />
              <div className="absolute inset-2 rounded-full bg-cyan-500/30 animate-pulse" />
              <Fingerprint className="h-16 w-16 text-cyan-400 relative z-10 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-white mt-6">Scanning...</h2>
            <p className="text-cyan-400 font-medium">{message}</p>
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              Waiting for ESP32 response...
            </div>
          </div>
        )}

        {/* SUCCESS — Green checkmark */}
        {step === 2 && (
          <div className="text-center w-full max-w-sm space-y-6 flex flex-col items-center">
            <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-green-500/20">
              <CheckCircle2 className="h-20 w-20 text-green-400 animate-bounce" />
            </div>
            <h2 className="text-3xl font-bold text-white mt-6">Success!</h2>
            <p className="text-green-400 text-lg">{message}</p>
            <p className="text-slate-400 text-sm animate-pulse mt-4">Redirecting to dashboard...</p>
          </div>
        )}

        {/* ERROR */}
        {step === 3 && (
          <div className="text-center w-full max-w-sm space-y-6 flex flex-col items-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-red-500/20">
              <XCircle className="h-12 w-12 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mt-6">Enrollment Failed</h2>
            <p className="text-red-400">{message}</p>
            <button
              onClick={() => { setStep(0); setMessage(""); setTaskId(null); }}
              className="mt-4 rounded-xl border border-slate-600 px-6 py-3 text-white hover:bg-slate-800"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default UserFingerprintRegistrationPage;
