import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteMerchant, getAllMerchants } from "../../api/api";
import DataTable from "../../components/DataTable";
import { adminNav } from "../../components/navigation";
import DashboardLayout from "../../layouts/DashboardLayout";

function AdminMerchantsPage() {
  const [rows, setRows] = useState([]);

  const load = async () => {
    const response = await getAllMerchants();
    setRows(response.data.merchants);
  };

  useEffect(() => {
    load();
  }, []);

  const columns = [
    { key: "name", label: "Merchant" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "walletBalance", label: "Wallet", render: (row) => `₹${Number(row.walletBalance).toFixed(2)}` },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <button
          type="button"
          onClick={async () => {
            await deleteMerchant(row.id);
            load();
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout role="admin" title="Merchants" description="Manage registered merchants and access control." navItems={adminNav}>
      <DataTable columns={columns} rows={rows} emptyText="No merchants available." />
    </DashboardLayout>
  );
}

export default AdminMerchantsPage;
