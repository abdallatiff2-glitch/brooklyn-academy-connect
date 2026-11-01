import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { isPasswordSetupLink } from "@/lib/password-recovery";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [
    { title: "Set Your Password — Brooklyn Academy" },
    { name: "description", content: "Securely set or recover your Brooklyn Academy account password." },
    { property: "og:title", content: "Brooklyn Academy Password Recovery" },
    { property: "og:description", content: "Set your password securely using your email link." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: ResetPassword,
});

function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const setupLink = isPasswordSetupLink(window.location.hash);
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "PASSWORD_RECOVERY" || setupLink) && session) setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (setupLink && data.session) setReady(true);
      setChecking(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready) return;
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    if (password !== form.get("confirm")) return setMessage("The passwords do not match.");
    setBusy(true); setMessage("");
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) setMessage(error.message);
      else { setDone(true); await supabase.auth.signOut(); }
    } catch { setMessage("Could not save your password. Please try again."); }
    finally { setBusy(false); }
  }

  return <SiteLayout><section className="container-x py-16">
    <div className="mx-auto max-w-md rounded-3xl bg-card p-8 shadow-soft">
      <KeyRound className="h-10 w-10 text-primary" />
      <h1 className="mt-3 text-3xl font-bold text-primary">Set your password</h1>
      {checking ? <p className="mt-4">Checking your link…</p> : done ? <><p className="mt-4">Your password has been saved.</p><Button asChild className="mt-6"><Link to="/portal">Go to sign in</Link></Button></> : ready ?
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold">New password<input name="password" type="password" required minLength={6} autoComplete="new-password" className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3" /></label>
          <label className="block text-sm font-semibold">Confirm password<input name="confirm" type="password" required minLength={6} autoComplete="new-password" className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3" /></label>
          {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
          <Button disabled={busy} className="w-full" type="submit">{busy ? "Saving…" : "Save password"}</Button>
        </form> : <><p className="mt-4 text-muted-foreground">This link is missing or has expired. Request a new recovery email.</p><Button asChild className="mt-6"><Link to="/portal">Back to sign in</Link></Button></>}
    </div>
  </section></SiteLayout>;
}