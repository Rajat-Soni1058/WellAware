import { Link } from "react-router-dom";
import { Activity, ArrowUpRight, BarChart3, HeartHandshake, Settings, Users } from "lucide-react";
import { BackendStatus } from "@/components/BackendStatus";
import { Brand } from "@/components/Brand";
import { Card } from "@/components/ui";
import { useDemoStudents } from "@/store/demoStudents";

const dashboardLinks = [
  { label: "Students", description: "Student support directory", to: "/students", icon: Users, index: "01" },
  { label: "Early Signals", description: "Intelligent signal monitoring", to: "/signals", icon: Activity, index: "02" },
  { label: "Support Actions", description: "Human-led interventions", to: "/support", icon: HeartHandshake, index: "03" },
  { label: "Insights", description: "Wellbeing intelligence", to: "/insights", icon: BarChart3, index: "04" },
  { label: "Settings", description: "Workspace configuration", to: "/settings", icon: Settings },
];

export function Overview() {
  const { organizationName } = useDemoStudents();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <header className="border-b border-line/80 bg-shell/65">
        <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3 sm:px-8">
          <Brand />
          <BackendStatus />
        </div>
      </header>

      <div className="mx-auto max-w-[1080px] px-5 pb-10 pt-9 sm:px-8 sm:pt-12">
        <section aria-labelledby="workspace-name" className="text-center motion-safe:animate-fade-up">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-accent sm:text-[11px]">
            Intelligent Support Workspace
          </p>
          <h1 id="workspace-name" className="mt-3 break-words text-4xl font-bold leading-tight tracking-[-0.045em] text-ink sm:text-5xl lg:text-6xl">
            {organizationName}
          </h1>
          <p className="mt-3 text-base font-medium text-ink motion-safe:animate-fade-up sm:text-lg" style={{ animationDelay: "100ms" }}>
            {greeting}, Support Team!
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted sm:text-[15px]">
            Intelligence for earlier, more meaningful support.
          </p>
        </section>

        <div className="pointer-events-none relative mx-auto mb-5 mt-4 max-w-[920px] sm:mb-7 sm:mt-5" aria-hidden="true">
          <div className="signal-grid absolute inset-0" />
          <svg viewBox="0 0 920 98" preserveAspectRatio="none" className="relative h-20 w-full text-accent sm:h-24" fill="none">
            <defs>
              <linearGradient id="workspace-wave" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                <stop offset="17%" stopColor="currentColor" stopOpacity=".6" />
                <stop offset="48%" stopColor="currentColor" />
                <stop offset="83%" stopColor="currentColor" stopOpacity=".7" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 52H63C86 52 89 43 109 43S133 62 151 62 180 38 198 38 226 56 245 56 269 47 285 47 308 51 322 51C342 51 350 67 367 67 388 67 391 28 408 28 425 28 430 78 449 78 465 78 474 13 492 13 512 13 518 69 536 69 554 69 559 39 580 39 600 39 603 58 626 58 647 58 649 48 669 48S687 62 711 62 735 39 756 39 778 55 799 55 829 46 851 46 872 52 893 52H920"
              stroke="url(#workspace-wave)"
              strokeWidth="1.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="drop-shadow-[0_0_6px_rgb(var(--accent)/0.6)] motion-safe:animate-signal-glow"
            />
          </svg>
        </div>

        <nav
          aria-label="Dashboard sections"
          className="grid auto-rows-fr grid-cols-1 gap-[var(--card-gap)] [--card-gap:1rem] sm:grid-cols-2 sm:[--card-gap:1.25rem]"
        >
          {dashboardLinks.map(({ label, description, to, icon: Icon, index }) => (
            <Link
              key={to}
              to={to}
              className="group min-w-0 rounded-2xl sm:last:col-span-2 sm:last:w-[calc((100%_-_var(--card-gap))_/_2)] sm:last:justify-self-center"
            >
              <Card className="relative flex h-full min-h-28 items-center gap-3.5 px-4 py-5 pr-12 transition-[transform,background,border-color,box-shadow] duration-200 group-hover:border-accent/45 group-hover:bg-raised group-hover:shadow-card-hover group-focus-visible:border-accent/60 motion-safe:group-hover:-translate-y-0.5 sm:min-h-32 sm:gap-4 sm:px-5 sm:pr-14">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent-soft text-accent shadow-glow sm:h-14 sm:w-14">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-semibold tracking-tight text-ink sm:text-[19px]">{label}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-[13px]">{description}</span>
                </span>
                <ArrowUpRight className="absolute right-4 top-4 h-4 w-4 text-accent/80 transition-colors group-hover:text-accent" aria-hidden="true" />
                {index && (
                  <span className="absolute bottom-4 right-4 font-mono text-[11px] tracking-widest text-muted" aria-hidden="true">{index}</span>
                )}
              </Card>
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
