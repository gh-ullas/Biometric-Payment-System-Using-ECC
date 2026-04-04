function AlertBanner({ variant = "info", children }) {
  const variants = {
    info: "border-cyan-400/20 bg-cyan-400/10 text-cyan-100",
    success: "border-emerald-400/20 bg-emerald-500/10 text-emerald-100",
    error: "border-rose-400/20 bg-rose-500/10 text-rose-100",
    warning: "border-amber-400/20 bg-amber-500/10 text-amber-100",
  };

  return <div className={`rounded-2xl border px-4 py-3 text-sm ${variants[variant]}`}>{children}</div>;
}

export default AlertBanner;
