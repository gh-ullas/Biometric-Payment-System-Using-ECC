import { useEffect, useState } from "react";
import { getAllTransactions } from "../../api/api";
import DataTable from "../../components/DataTable";
import { adminNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";
import LoadingSpinner from "../../components/LoadingSpinner";
import AlertBanner from "../../components/AlertBanner";

const renderTypeBadge = (type) => {
  const typeColors = {
    DEPOSIT: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    WITHDRAW: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    PAYMENT: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  };
  const colorClass = typeColors[type] || "bg-slate-500/20 text-slate-400 border-slate-500/30";
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${colorClass}`}>
      {type || "UNKNOWN"}
    </span>
  );
};

const renderStatusBadge = (status) => {
  const statusColors = {
    SUCCESS: "text-emerald-400",
    PENDING: "text-amber-400",
    FAILED: "text-rose-400",
  };
  return <span className={`font-semibold ${statusColors[status] || "text-slate-300"}`}>{status}</span>;
};

const columns = [
  { key: "accountId", label: "Account ID", render: (row) => row.userId || row.merchantId || "N/A" },
  { key: "type", label: "Type", render: (row) => renderTypeBadge(row.type) },
  { key: "amount", label: "Amount", render: (row) => `₹${Number(row.amount).toFixed(2)}` },
  { key: "status", label: "Status", render: (row) => renderStatusBadge(row.status) },
  { key: "timestamp", label: "Date", render: (row) => new Date(row.timestamp).toLocaleString() },
];

function AdminTransactionsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    
    setLoading(true);
    getAllTransactions()
      .then((response) => {
        if (active) {
          setRows(response.data || []);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError("Failed to load transactions. Please try again later.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout role="admin" title="Transactions" description="Audit system-wide financial activity." navItems={adminNav}>
      <div className="panel-surface p-6">
        {loading ? (
          <div className="py-12 flex justify-center">
            <LoadingSpinner label="Loading all transactions..." />
          </div>
        ) : error ? (
          <AlertBanner variant="error">{error}</AlertBanner>
        ) : (
          <DataTable columns={columns} rows={rows} emptyText="No transactions available." />
        )}
      </div>
    </DashboardLayout>
  );
}

export default AdminTransactionsPage;
