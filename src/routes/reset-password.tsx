import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — Brooklyn Academy" },
      { name: "description", content: "Set a new password for your Brooklyn Academy portal account." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Reset Password — Brooklyn Academy" },
      { property: "og:description", content: "Set a new portal password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

const field = "w-full rounded-xl border border-input bg-card px-4 py-3 outline-none focus:ring-2 focus:ring-ring";

function ResetPassword() {
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as { password: string; confirm: string };
    if (f.password !== f.confirm) return setMsg("Passwords do not match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: f.password });
    setBusy(false);
    if (error) return setMsg(error.message);
    setMsg("Password updated. Redirecting…");
    setTimeout(() => navigate({ to: "/portal" }), 1200);
  }

  return (
    <SiteLayout>
      <section className="container-x py-16">
        <div className="mx-auto max-w-md rounded-3xl bg-card p-8 shadow-soft">
          <h1 className="text-3xl font-bold text-primary">Set a new password</h1>
          <form onSubmit={submit} className="mt-6 space-y-3">
            <input name="password" type="password" required minLength={6} placeholder="New password" className={field} />
            <input name="confirm" type="password" required minLength={6} placeholder="Confirm password" className={field} />
            {msg && <p className="text-sm font-semibold text-accent-deep">{msg}</p>}
            <button disabled={busy} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-60">{busy ? "Please wait…" : "Update password"}</button>
          </form>
        </div>
      </section>
    </SiteLayout>
  );
}
