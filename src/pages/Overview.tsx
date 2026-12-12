import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Activity, ArrowUpRight, BarChart3, Bot, HeartHandshake, Settings, Users } from "lucide-react";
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
  const greeting =
    hour >= 5 && hour < 12
      ? "Good morning, Support Team!"
      : hour >= 12 && hour < 17
        ? "Good afternoon, Support Team!"
        : "Good evening, Support Team!";
  const [typedGreeting, setTypedGreeting] = useState("");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedGreeting(greeting);
      return;
    }

    setTypedGreeting("");
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTypedGreeting(greeting.slice(0, index));
      if (index >= greeting.length) window.clearInterval(timer);
    }, 42);

    return () => window.clearInterval(timer);
  }, [greeting]);

  return (
    <>
      <header className="border-b border-line/80 bg-white/90">
        <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3 sm:px-8">
          <Brand />
          <BackendStatus />
        </div>
      </header>

      <div className="mx-auto max-w-[1080px] px-5 pb-28 pt-9 sm:px-8 sm:pb-10 sm:pt-12">
        <section aria-labelledby="workspace-name" className="text-center motion-safe:animate-fade-up">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-accent sm:text-[11px]">
            Intelligent Support Workspace
          </p>
          <h1 id="workspace-name" className="mt-3 break-words text-4xl font-bold leading-tight tracking-[-0.045em] text-ink sm:text-5xl lg:text-6xl">
            {organizationName}
          </h1>
          <p className="mt-3 min-h-7 text-base font-medium text-ink sm:text-lg" aria-label={greeting}>
            {typedGreeting}
            {typedGreeting !== greeting && <span className="ml-0.5 inline-block h-[1em] w-px align-[-0.12em] bg-accent motion-safe:animate-pulse" aria-hidden="true" />}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted motion-safe:animate-fade-up sm:text-[15px]" style={{ animationDelay: "100ms" }}>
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
          className="grid auto-rows-fr grid-cols-1 gap-6 [--card-gap:1.5rem] sm:grid-cols-2 sm:gap-7"
        >
          {dashboardLinks.map(({ label, description, to, icon: Icon, index }) => (
            <Link
              key={to}
              to={to}
              className="group min-w-0 rounded-2xl sm:last:col-span-2 sm:last:w-[calc((100%_-_1.75rem)_/_2)] sm:last:justify-self-center"
            >
              <Card className="relative flex h-full min-h-32 items-center gap-4 px-5 py-6 pr-14 transition-[transform,background,border-color,box-shadow] duration-200 group-hover:border-accent/45 group-hover:bg-raised group-hover:shadow-card-hover group-focus-visible:border-accent/60 motion-safe:group-hover:-translate-y-1 sm:min-h-36 sm:gap-5 sm:px-6 sm:pr-16">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent-soft text-accent shadow-sm sm:h-16 sm:w-16">
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[17px] font-semibold tracking-tight text-ink sm:text-[20px]">{label}</span>
                  <span className="mt-1.5 block text-[13px] leading-relaxed text-muted sm:text-[14px]">{description}</span>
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

      <Link
        to="/assistant"
        aria-label="Open WellAware AI Assistant"
        className="group fixed bottom-4 right-4 z-40 flex flex-col items-center gap-1.5 rounded-2xl bg-white/95 p-2 text-center shadow-card ring-1 ring-line backdrop-blur transition-transform duration-200 hover:-translate-y-1 hover:shadow-card-hover motion-safe:animate-fade-up sm:bottom-6 sm:right-6"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-14 sm:w-14">
          <Bot className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
        <span className="whitespace-nowrap text-[10px] font-semibold text-accent sm:text-[11px]">
          WellAware AI Assistant
        </span>
      </Link>
    </>
  );
}
