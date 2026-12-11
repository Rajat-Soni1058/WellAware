import type { FormEvent } from "react";
import { Brand } from "@/components/Brand";
import { Button, Card } from "@/components/ui";

export function Login({ onSignIn }: { onSignIn: (organizationName: string) => void }) {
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
      password.setCustomValidity("Enter a demo password.");
      password.reportValidity();
      return;
    }

    form.reset();
    onSignIn(organizationName);
  }

  const inputClass =
    "mt-1.5 h-11 w-full rounded-xl border border-line-strong bg-inset px-3.5 text-sm text-ink shadow-sm transition-colors hover:border-accent/45";

  return (
    <main className="login-backdrop grid min-h-screen place-items-center px-5 py-10">
      <Card className="w-full max-w-[430px] p-7 motion-safe:animate-fade-up sm:p-9">
        <div className="mb-7">
          <Brand />
        </div>
        <h1 className="text-[26px] font-bold tracking-tight text-ink">Sign in</h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-copy">
          This demo accepts any organization name and demo password. Use fictional credentials.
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
              type="password"
              autoComplete="new-password"
              className={inputClass}
              onInput={(event) => event.currentTarget.setCustomValidity("")}
              required
            />
          </div>
          <Button type="submit" size="lg" className="w-full">Sign In</Button>
        </form>
      </Card>
    </main>
  );
}
