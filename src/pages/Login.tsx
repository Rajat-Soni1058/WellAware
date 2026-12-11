import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Brand } from "@/components/Brand";
import { Button, Card } from "@/components/ui";

export function Login({ onSignIn }: { onSignIn: (organizationName: string) => void }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: "error" | "info"; text: string } | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const organization = form.elements.namedItem("organization") as HTMLInputElement;
    const password = form.elements.namedItem("password") as HTMLInputElement;
    const organizationName = organization.value.trim();

    if (!organizationName) {
      organization.setCustomValidity("Enter your organization name.");
      organization.reportValidity();
      return;
    }
    if (!password.value.trim()) {
      password.setCustomValidity("Enter your password.");
      password.reportValidity();
      return;
    }

    if (mode === "signup") {
      const confirmPassword = form.elements.namedItem("confirmPassword") as HTMLInputElement;
      if (!confirmPassword.value.trim()) {
        confirmPassword.setCustomValidity("Confirm your password.");
        confirmPassword.reportValidity();
        return;
      }
      if (password.value !== confirmPassword.value) {
        confirmPassword.setCustomValidity("Passwords do not match.");
        confirmPassword.reportValidity();
        setNotice({ type: "error", text: "Passwords do not match. Please try again." });
        return;
      }
    }

    setLoading(true);
    setNotice({
      type: "info",
      text: mode === "signup" ? "Creating your organization workspace..." : "Signing in to your workspace...",
    });
    window.setTimeout(() => {
      form.reset();
      onSignIn(organizationName);
    }, 1300);
  }

  const inputClass =
    "mt-1.5 h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-sm text-ink shadow-sm transition-all duration-150 hover:border-accent/45 focus:border-accent";
  const signup = mode === "signup";

  return (
    <main className="login-backdrop grid min-h-screen place-items-center px-5 py-10">
      <Card className="w-full max-w-[430px] p-7 shadow-card motion-safe:animate-fade-up sm:p-9">
        <div className="mb-7">
          <Brand />
        </div>
        <div key={mode} className="motion-safe:animate-fade-up">
          <h1 className="text-[26px] font-bold tracking-tight text-ink">{signup ? "Create your account" : "Sign in"}</h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-copy">
            {signup ? "Set up your organization wellbeing workspace." : "Access your student wellbeing workspace."}
          </p>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit} autoComplete="off">
            <div>
              <label htmlFor="organization" className="text-[13px] font-semibold text-copy">Organization Name</label>
              <input
                id="organization"
                name="organization"
                className={inputClass}
                onInput={(event) => event.currentTarget.setCustomValidity("")}
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="text-[13px] font-semibold text-copy">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={signup ? "new-password" : "current-password"}
                className={inputClass}
                onInput={(event) => {
                  event.currentTarget.setCustomValidity("");
                  const confirmPassword = event.currentTarget.form?.elements.namedItem("confirmPassword");
                  if (confirmPassword instanceof HTMLInputElement) confirmPassword.setCustomValidity("");
                  setNotice(null);
                }}
                required
              />
            </div>
            {signup && (
              <div>
                <label htmlFor="confirmPassword" className="text-[13px] font-semibold text-copy">Confirm Password</label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  className={inputClass}
                  onInput={(event) => {
                    event.currentTarget.setCustomValidity("");
                    setNotice(null);
                  }}
                  required
                />
              </div>
            )}
            {notice && (
              <div
                className={`flex min-h-10 items-center gap-2 rounded-xl border px-3 py-2 text-[13px] motion-safe:animate-fade-up ${
                  notice.type === "error"
                    ? "border-signal-danger-border bg-signal-danger-bg text-signal-danger"
                    : "border-signal-info-border bg-signal-info-bg text-signal-info"
                }`}
                role={notice.type === "error" ? "alert" : "status"}
                aria-live="polite"
              >
                {notice.type === "info" && <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />}
                <span>{notice.text}</span>
              </div>
            )}
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {signup ? "Creating account..." : "Signing in..."}
                </>
              ) : signup ? "Create Account" : "Sign In"}
            </Button>
          </form>
          <p className="mt-5 text-center text-[13px] text-copy">
            {signup ? "Already have an account? " : "Don't have an account? "}
            <button
              type="button"
              disabled={loading}
              className="font-semibold text-accent underline-offset-4 transition-colors hover:text-accent-strong hover:underline"
              onClick={() => {
                setMode(signup ? "signin" : "signup");
                setNotice(null);
              }}
            >
              {signup ? "Sign In" : "Create an account"}
            </button>
          </p>
        </div>
      </Card>
    </main>
  );
}
