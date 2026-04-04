import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { approveWithdraw, getWithdrawRequests, rejectWithdraw } from "../../api/api";
import DataTable from "../../components/DataTable";
import { adminNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";

function AdminWithdrawRequestsPage() {
  const [rows, setRows] = useState([]);

  const load = async () => {
    const response = await getWithdrawRequests();
    setRows(response.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const columns = [
    { key: "name", label: "Account" },
    { key: "actorRole", label: "Role" },
    { key: "amount", label: "Amount", render: (row) => `₹${Number(row.amount).toFixed(2)}` },
    { key: "status", label: "Status" },
    { key: "date", label: "Date", render: (row) => new Date(row.date).toLocaleString() },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={async () => {
              await approveWithdraw(row.id);
              load();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4" />
            Approve
          </button>
          <button
            type="button"
            onClick={async () => {
              await rejectWithdraw(row.id);
              load();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200"
          >
            <XCircle className="h-4 w-4" />
            Reject
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout role="admin" title="Withdraw Requests" description="Approve or reject pending payout requests." navItems={adminNav}>
      <DataTable columns={columns} rows={rows} emptyText="No withdrawal requests found." />
    </DashboardLayout>
  );
}

export default AdminWithdrawRequestsPage;
