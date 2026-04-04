import { Link } from "react-router-dom";

function AuthLayout({ badge, title, description, aside, children }) {
  return (
    <div className="min-h-screen bg-app-gradient">
      <div className="mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-6 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:px-10">
        <section className="space-y-8">
          <Link to="/" className="inline-flex items-center gap-3 text-sm font-semibold text-white/80">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.3em]">
              BPSECC
            </span>
            Biometric Payment System
          </Link>
          <div className="space-y-4">
            <span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">
              {badge}
            </span>
            <h1 className="max-w-2xl text-4xl font-black leading-tight text-white sm:text-5xl">
              Secure payments using fingerprint and ECC.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate-300">{description}</p>
          </div>
          {aside}
        </section>

        <section className="panel-surface shadow-soft">
          {title ? (
            <div className="border-b border-white/10 px-6 py-6 sm:px-8">
              <h2 className="text-2xl font-bold text-white">{title}</h2>
            </div>
          ) : null}
          <div className="px-6 py-6 sm:px-8">{children}</div>
        </section>
      </div>
    </div>
  );
}

export default AuthLayout;
