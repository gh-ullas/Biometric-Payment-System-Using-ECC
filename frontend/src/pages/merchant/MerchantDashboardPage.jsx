import { CreditCard, History, Wallet2 } from "lucide-react";
import { useEffect, useState } from "react";
import ActionCard from "../../components/ActionCard";
import BalanceCard from "../../components/BalanceCard";
import { merchantNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";

function MerchantDashboardPage() {
  const { session, refreshProfile } = useAuth();
  const [balanceVisible, setBalanceVisible] = useState(false);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  return (
    <DashboardLayout
      role="merchant"
      title="Merchant Dashboard"
      description="Collect biometric payments, monitor wallet funds, and manage merchant settlements."
      navItems={merchantNav}
    >
      <div className="space-y-6">
        <BalanceCard
          balance={session.profile?.walletBalance}
          visible={balanceVisible}
          onToggle={() => setBalanceVisible((current) => !current)}
          caption="Merchant wallets support withdrawals and payment generation only."
        />
        <div className="grid gap-5 md:grid-cols-3">
          <ActionCard to="/merchant/withdraw" title="Withdraw" description="Send a settlement request for admin approval." icon={Wallet2} />
          <ActionCard to="/merchant/transactions" title="Transaction History" description="Track payment requests, received funds, and withdrawals." icon={History} />
          <ActionCard to="/merchant/create-payment" title="Generate Payment" description="Create a customer payment request with biometric confirmation." icon={CreditCard} />
        </div>
      </div>
    </DashboardLayout>
  );
}

export default MerchantDashboardPage;
