import { Fingerprint, History, IndianRupee, Wallet2 } from "lucide-react";
import { useEffect, useState } from "react";
import ActionCard from "../../components/ActionCard";
import AlertBanner from "../../components/AlertBanner";
import BalanceCard from "../../components/BalanceCard";
import { userNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

function UserDashboardPage() {
  const { session, refreshProfile } = useAuth();
  const [balanceVisible, setBalanceVisible] = useState(false);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  return (
    <DashboardLayout
      role="user"
      title="User Dashboard"
      description="See your wallet, manage money flow, and prepare biometric identity for secure payments."
      navItems={userNav}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Overview</h2>
          <button
            onClick={() => refreshProfile()}
            className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
          >
            Refresh Balance
          </button>
        </div>
        <BalanceCard
          balance={session.profile?.walletBalance}
          visible={balanceVisible}
          onToggle={() => setBalanceVisible((current) => !current)}
          caption={`Fingerprint status: ${session.profile?.fingerprintTemplateId != null ? "Linked" : "Not linked"}`}
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <ActionCard to="/user/add-money" title="Add Money" description="Top up wallet using Razorpay." icon={IndianRupee} />
          <ActionCard to="/user/withdraw" title="Withdraw Money" description="Send a withdrawal request for admin approval." icon={Wallet2} />
          <ActionCard to="/user/register-fingerprint" title="Register Fingerprint" description="Map your physical Biometric template ID securely using the ESP32." icon={Fingerprint} />
          <ActionCard to="/user/transactions" title="Transaction History" description="Review deposits, withdrawals, and biometric payment records." icon={History} />
        </div>
      </div>
    </DashboardLayout>
  );
}

export default UserDashboardPage;
