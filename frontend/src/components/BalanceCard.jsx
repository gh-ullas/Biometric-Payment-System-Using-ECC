import { Eye, EyeOff, WalletCards } from "lucide-react";

function BalanceCard({ balance, visible, onToggle, caption }) {
  return (
    <div className="panel-surface overflow-hidden">
      <div className="flex items-start justify-between gap-4 p-6">
        <div>
          <div className="inline-flex rounded-2xl bg-cyan-400/10 p-3 text-cyan-200">
            <WalletCards className="h-6 w-6" />
          </div>
          <p className="mt-4 text-sm font-medium text-slate-400">Wallet Balance</p>
          <div className="mt-2 flex items-center gap-3">
            <p className="text-4xl font-black tracking-tight text-white">
              {visible ? `₹${Number(balance ?? 0).toFixed(2)}` : "₹ ••••••"}
            </p>
            <button
              type="button"
              onClick={onToggle}
              className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10"
            >
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
      {caption ? <div className="border-t border-white/10 px-6 py-4 text-sm text-slate-400">{caption}</div> : null}
    </div>
  );
}

export default BalanceCard;
