import { NavLink } from "react-router-dom";

const links = [
  { to: "/sorting", label: "Sorting" },
  { to: "/searching", label: "Searching" },
  { to: "/graphs", label: "Graphs" },
  { to: "/structures", label: "Structures" },
  { to: "/arena", label: "Arena" },
];

export default function Navbar() {
  return (
    <header className="border-b border-border bg-panel/60 backdrop-blur sticky top-0 z-10">
      <div className="max-w-[1180px] mx-auto px-4 h-14 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="flex items-end gap-[2px] h-5">
            <span className="w-[3px] h-2 bg-indigo rounded-sm" />
            <span className="w-[3px] h-3.5 bg-violet rounded-sm" />
            <span className="w-[3px] h-5 bg-indigo rounded-sm" />
          </div>
          <span className="font-bold tracking-wide text-white">ALGOX</span>
        </NavLink>

        <nav className="flex items-center gap-5">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                "text-sm font-medium transition-colors " +
                (isActive ? "text-white" : "text-muted hover:text-white")
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}