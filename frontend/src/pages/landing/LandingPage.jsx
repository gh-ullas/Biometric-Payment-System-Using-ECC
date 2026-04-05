import { Fingerprint, ShieldCheck, Store, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

const cards = [
  {
    title: "User",
    to: "/user/login",
    description: "Manage wallet balance, fingerprint onboarding, deposits, withdrawals, and payment history.",
    icon: UserRound,
  },
  {
    title: "Merchant",
    to: "/merchant/login",
    description: "Generate payment requests, track settlements, and manage merchant withdrawal requests.",
    icon: Store,
  },
  {
    title: "Admin",
    to: "/admin/login",
    description: "Oversee users, merchants, transactions, and withdrawal approvals through a single control center.",
    icon: ShieldCheck,
  },
];

function LandingPage() {
  return (
    <div className="bg-app-gradient min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-10 lg:px-10">
        <header className="panel-surface shadow-soft overflow-hidden px-6 py-10 sm:px-10 sm:py-14">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200">
              <Fingerprint className="h-4 w-4" />
              Biometric Payment System
            </span>
            <h1 className="mt-6 max-w-4xl font-['Space_Grotesk'] text-5xl font-bold leading-tight text-white sm:text-6xl">
              Make effortless yet secure payments using your fingerprint.
            </h1>
            <p className="mt-6 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
              Experience the future of payments with our biometric system. Whether you're a user looking to manage your wallet and transactions, a merchant aiming to streamline payments and settlements, our platform offers a seamless and secure solution for all your payment needs.
            </p>
          </div>
        </header>

        <section className="mt-10 grid gap-6 lg:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="panel-surface shadow-soft group overflow-hidden p-6 transition duration-300 hover:-translate-y-2 hover:border-cyan-400/30 hover:bg-cyan-400/10"
            >
              <div className="inline-flex rounded-3xl bg-white/10 p-4 text-cyan-200">
                <card.icon className="h-8 w-8" />
              </div>
              <h2 className="mt-6 text-3xl font-black text-white">{card.title}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-300">{card.description}</p>
              <span className="mt-8 inline-block text-sm font-bold text-cyan-200">
                Go to {card.title} Login
              </span>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}

export default LandingPage;
