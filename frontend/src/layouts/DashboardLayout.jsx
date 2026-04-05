import { ChevronDown, LogOut, ShieldCheck, UserCircle2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function DashboardLayout({ title, description, role, navItems, children }) {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const profileLinks = useMemo(() => {
    if (role === "admin") {
      return [];
    }
    return [
      { to: `/${role}/profile`, label: "Edit Profile" },
      { to: `/${role}/change-password`, label: "Change Password" },
    ];
  }, [role]);

  const onLogout = () => {
    logout();
    navigate(`/${role}/login`);
  };

  return (
    <div className="min-h-screen bg-[#08101f] text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-4 sm:px-6 lg:flex-row lg:gap-6 lg:px-8">
        <aside className="panel-surface mb-6 w-full p-5 lg:mb-0 lg:w-80 lg:self-start">
          <Link to="/" className="mb-8 block">
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">Touch And Pay</p>
            <h2 className="mt-3 text-2xl font-black">Biometric Payment System</h2>
          </Link>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-cyan-400/15 text-cyan-100"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="flex-1">
          <header className="panel-surface relative z-30 mb-6 flex flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">{role} panel</p>
              <h1 className="mt-2 text-3xl font-black">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300">{description}</p>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((current) => !current)}
                className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:bg-white/10"
              >
                <span className="rounded-full bg-cyan-400/20 p-2 text-cyan-200">
                  {role === "admin" ? <ShieldCheck className="h-5 w-5" /> : <UserCircle2 className="h-5 w-5" />}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">
                    {session.profile?.name ?? "Account"}
                  </span>
                  <span className="block text-xs text-slate-400">
                    {session.profile?.phone ?? session.profile?.username ?? session.profile?.email ?? role}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {menuOpen ? (
                <div className="absolute right-0 z-50 mt-3 w-56 rounded-2xl border border-white/10 bg-slate-950/95 p-2 shadow-soft backdrop-blur">
                  {profileLinks.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block rounded-xl px-3 py-2 text-sm text-slate-200 transition hover:bg-white/5"
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-200 transition hover:bg-rose-500/10"
                    onClick={onLogout}
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
