import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Activity,
  BarChart3,
  HeartHandshake,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BackendStatus } from "@/components/BackendStatus";
import { Brand } from "@/components/Brand";

const navigation = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/students", label: "Students", icon: Users },
  { to: "/signals", label: "Early Signals", icon: Activity },
  { to: "/support", label: "Support Actions", icon: HeartHandshake },
  { to: "/insights", label: "Insights", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppLayout() {
  const location = useLocation();

  if (location.pathname === "/") {
    return (
      <main className="workspace-backdrop min-h-screen">
        <Outlet />
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:flex-row">
      {/* Sidebar */}
      <aside className="z-30 flex flex-col border-b border-line bg-shell text-ink lg:sticky lg:top-0 lg:h-dvh lg:w-[248px] lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        {/* Brand */}
        <div className="px-4 py-3.5 lg:px-5 lg:pb-6 lg:pt-7">
          <Brand tagline />
        </div>

        {/* Navigation */}
        <nav aria-label="Primary" className="grid grid-cols-2 gap-1 px-3 sm:grid-cols-3 lg:block lg:flex-1 lg:space-y-1">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end as boolean | undefined}
              className={({ isActive }) =>
                cn(
                  "group flex items-center gap-1.5 rounded-xl border border-transparent px-2 py-2 text-[13px] font-medium transition-colors lg:gap-3 lg:px-3 lg:py-2.5",
                  isActive
                    ? "border-accent/20 bg-accent-soft text-accent"
                    : "text-copy hover:bg-surface hover:text-ink"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn("h-[18px] w-[18px] shrink-0 transition-colors", isActive ? "text-accent" : "text-accent/70 group-hover:text-accent")}
                    aria-hidden="true"
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="mt-3 grid grid-cols-2 items-center gap-1 border-t border-line px-3 pb-3 pt-2 lg:flex lg:flex-col lg:items-stretch lg:pt-3">
          <div className="px-2 pb-1"><BackendStatus /></div>
          <NavLink
            to="/privacy"
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2 rounded-xl border border-transparent px-2.5 py-2.5 text-[13px] font-medium transition-colors lg:px-3",
                isActive ? "border-accent/20 bg-accent-soft text-accent" : "text-copy hover:bg-surface hover:text-ink"
              )
            }
          >
            <ShieldCheck className="h-[18px] w-[18px] shrink-0 text-accent/70" aria-hidden="true" />
            Privacy &amp; Governance
          </NavLink>

          <div className="col-span-2 mt-1 rounded-xl border border-line bg-surface px-3 py-2.5 lg:mt-3">
            <button
              type="button"
              className="flex w-full items-center gap-3 text-left"
              aria-label="Support Team account"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-bold text-accent">
                ST
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-ink">Support Team</span>
                <span className="block truncate text-[11px] text-muted">Central University</span>
              </span>
              <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main key={location.pathname} className="flex-1 px-4 py-6 motion-safe:animate-fade-up sm:px-6 sm:py-8 lg:px-9 lg:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
