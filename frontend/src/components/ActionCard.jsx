import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

function ActionCard({ to, title, description, icon: Icon }) {
  return (
    <Link
      to={to}
      className="group subtle-card flex h-full flex-col justify-between p-5 transition hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-cyan-400/10"
    >
      <div>
        <span className="inline-flex rounded-2xl bg-white/10 p-3 text-cyan-200">
          <Icon className="h-5 w-5" />
        </span>
        <h3 className="mt-4 text-xl font-bold text-white">{title}</h3>
        <p className="mt-3 text-sm leading-7 text-slate-300">{description}</p>
      </div>
      <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200">
        Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
      </div>
    </Link>
  );
}

export default ActionCard;
