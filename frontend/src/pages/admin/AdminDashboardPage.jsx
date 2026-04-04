import { useEffect, useState } from "react";
import { getAllMerchants, getAllTransactions, getAllUsers } from "../../api/api";
import StatCard from "../../components/StatCard";
import { adminNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";

function AdminDashboardPage() {
  const [stats, setStats] = useState({ users: 0, merchants: 0, transactions: 0 });

  useEffect(() => {
    Promise.all([getAllUsers(), getAllMerchants(), getAllTransactions()]).then(
      ([users, merchants, transactions]) =>
        setStats({
          users: users.data.users?.length ?? 0,
          merchants: merchants.data.merchants?.length ?? 0,
          transactions: Array.isArray(transactions.data) ? transactions.data.length : 0,
        }),
    ).catch(() => {});
  }, []);

  return (
    <DashboardLayout
      role="admin"
      title="Admin Dashboard"
      description="Monitor network growth, transaction volume, and compliance actions."
      navItems={adminNav}
    >
      <div className="grid gap-5 md:grid-cols-3">
        <StatCard label="Total Users" value={stats.users} helper="Registered wallet customers" />
        <StatCard label="Total Merchants" value={stats.merchants} helper="Merchants able to generate payments" />
        <StatCard label="Total Transactions" value={stats.transactions} helper="System-wide financial activity" />
      </div>
    </DashboardLayout>
  );
}

export default AdminDashboardPage;
