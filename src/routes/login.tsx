import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { KeyRound } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign In — Brooklyn Academy" },
      { name: "description", content: "One sign-in for Brooklyn Academy administrators, staff and students." },
      { property: "og:title", content: "Brooklyn Academy Sign In" },
      { property: "og:description", content: "Administrators, staff and students sign in here." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

const field = "w-full rounded-xl border border-input bg-card px-4 py-3 outline-none focus:ring-2 focus:ring-ring";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    setBusy(true); setMsg(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) {
      setBusy(false);
      return setMsg(error?.message === "Email not confirmed" ? "Please click the confirmation link in your email first." : "Wrong email or password.");
    }
    const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id);
    const roles = (r ?? []).map((x) => x.role as string);
    setBusy(false);
    navigate({ to: roles.includes("admin") || roles.includes("staff") ? "/admin" : "/portal" });
  }

  async function forgot() {
    if (!email.trim()) return setMsg("Type your email above first.");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
    setMsg(error ? error.message : "If that account exists, a reset link has been sent to your email.");
  }

  return (
    <SiteLayout>
      <section className="container-x py-16">
        <div className="mx-auto max-w-md rounded-3xl bg-card p-8 shadow-soft">
          <KeyRound className="h-10 w-10 text-accent-deep" />
          <h1 className="mt-3 text-3xl font-bold text-primary">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">One login for administrators, staff and students. You'll be taken to the right area automatically.</p>
          <form onSubmit={submit} className="mt-6 space-y-3">
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="Email" className={field} />
            <input name="password" type="password" required minLength={6} placeholder="Password" className={field} />
            {msg && <p className="text-sm font-semibold text-accent-deep">{msg}</p>}
            <button disabled={busy} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-60">{busy ? "Please wait…" : "Sign in"}</button>
          </form>
          <button onClick={forgot} className="mt-4 block text-sm font-semibold text-muted-foreground hover:underline">Forgot password?</button>
          <div className="mt-4 flex flex-col gap-1 text-sm">
            <Link to="/portal" className="font-semibold text-primary hover:underline">New student or parent? Create an account</Link>
            <Link to="/admin" className="font-semibold text-primary hover:underline">First-time admin? Set up the admin account</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
