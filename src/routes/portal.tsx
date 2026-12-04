import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { LogOut, GraduationCap } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { CLASSES } from "@/lib/classes";

export const Route = createFileRoute("/portal")({
  head: () => ({
    meta: [
      { title: "Student Portal — Brooklyn Academy Results" },
      { name: "description", content: "Sign in to view term results, marks and grades at Brooklyn Academy." },
      { property: "og:title", content: "Brooklyn Academy Student Portal" },
      { property: "og:description", content: "Access results and marks securely online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Portal,
});

const field = "w-full rounded-xl border border-input bg-card px-4 py-3 outline-none focus:ring-2 focus:ring-ring";

function Portal() {
  const { user, isAdmin, loading } = useAuth();
  return (
    <SiteLayout>
      <section className="container-x py-16">
        {loading ? <p className="text-muted-foreground">Loading…</p> : user ? <Results userId={user.id} isAdmin={isAdmin} /> : <AuthForm />}
      </section>
    </SiteLayout>
  );
}

function AuthForm() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as { email: string; password: string; full_name?: string; student_class?: string };
    setBusy(true); setMsg(null);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email: f.email, password: f.password });
      if (error) setMsg(error.message);
    } else {
      const { error } = await supabase.auth.signUp({
        email: f.email, password: f.password,
        options: { emailRedirectTo: `${window.location.origin}/portal`, data: { full_name: f.full_name?.slice(0, 120), student_class: f.student_class?.slice(0, 40) } },
      });
      setMsg(error ? error.message : "Check your email to confirm your account, then sign in.");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-card p-8 shadow-soft">
      <GraduationCap className="h-10 w-10 text-accent-deep" />
      <h1 className="mt-3 text-3xl font-bold text-primary">Student Portal</h1>
      <p className="mt-1 text-sm text-muted-foreground">{mode === "in" ? "Sign in to view results and marks." : "Create a student/parent account."}</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        {mode === "up" && (<>
          <input name="full_name" required placeholder="Student full name" className={field} />
          <select name="student_class" required defaultValue="" className={field}>
            <option value="" disabled>Select class</option>
            {CLASSES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </>)}
        <input name="email" type="email" required placeholder="Email" className={field} />
        <input name="password" type="password" required minLength={6} placeholder="Password" className={field} />
        {msg && <p className="text-sm font-semibold text-accent-deep">{msg}</p>}
        <button disabled={busy} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-60">{busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}</button>
      </form>
      <button onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(null); }} className="mt-4 block text-sm font-semibold text-primary hover:underline">
        {mode === "in" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>
      {mode === "in" && (
        <button
          onClick={async () => {
            const email = (document.querySelector('input[name="email"]') as HTMLInputElement | null)?.value.trim();
            if (!email) return setMsg("Type your email above first, then tap Forgot password.");
            const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
            setMsg(error ? error.message : "If that account exists, a reset link has been sent to your email.");
          }}
          className="mt-2 block text-sm font-semibold text-muted-foreground hover:underline"
        >
          Forgot password?
        </button>
      )}
      <Link to="/admin" className="mt-4 block text-sm font-semibold text-primary hover:underline">Staff? Go to Admin login</Link>
    </div>
  );
}

type Result = { id: string; year: number; term: string; subject: string; marks: number; grade: string | null; remarks: string | null };

function Results({ userId, isAdmin }: { userId: string; isAdmin: boolean }) {
  const [profile, setProfile] = useState<{ full_name: string; student_class: string | null } | null>(null);
  const [rows, setRows] = useState<Result[]>([]);
  const [sel, setSel] = useState<string>("");

  useEffect(() => {
    supabase.from("profiles").select("full_name, student_class").eq("id", userId).maybeSingle().then(({ data }) => setProfile(data));
    supabase.from("results").select("*").eq("student_id", userId).order("year", { ascending: false }).then(({ data }) => setRows((data as Result[]) ?? []));
  }, [userId]);

  const periods = useMemo(() => Array.from(new Set(rows.map((r) => `${r.year} · ${r.term}`))), [rows]);
  const current = sel || periods[0] || "";
  const shown = rows.filter((r) => `${r.year} · ${r.term}` === current);
  const total = shown.reduce((s, r) => s + Number(r.marks), 0);
  const avg = shown.length ? (total / shown.length).toFixed(1) : "—";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Student portal</p>
          <h1 className="mt-2 text-4xl font-bold text-primary">Hello, {profile?.full_name || "Student"}</h1>
          <p className="text-muted-foreground">{profile?.student_class ? `Class ${profile.student_class}` : ""}</p>
        </div>
        <div className="flex gap-2">
          {isAdmin && <Link to="/admin" className="rounded-full bg-gold px-4 py-2 text-sm font-bold text-gold-foreground">Admin panel</Link>}
          <button onClick={() => supabase.auth.signOut()} className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold"><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="mt-10 rounded-3xl border-2 border-dashed p-12 text-center text-muted-foreground">No results have been published for you yet. Please check back after exams.</div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap gap-2">
            {periods.map((p) => (
              <button key={p} onClick={() => setSel(p)} className={`rounded-full px-4 py-2 text-sm font-bold ${p === current ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>{p}</button>
            ))}
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[["Subjects", shown.length], ["Total marks", total], ["Average", avg]].map(([l, v]) => (
              <div key={l as string} className="rounded-2xl bg-card p-5 shadow-soft"><div className="text-sm text-muted-foreground">{l}</div><div className="font-heading text-3xl font-bold text-primary">{v}</div></div>
            ))}
          </div>
          <div className="mt-6 overflow-x-auto rounded-2xl bg-card shadow-soft">
            <table className="w-full text-left text-sm">
              <thead className="bg-primary text-primary-foreground"><tr><th className="p-4">Subject</th><th className="p-4">Marks</th><th className="p-4">Grade</th><th className="p-4">Remarks</th></tr></thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id} className="border-t"><td className="p-4 font-semibold">{r.subject}</td><td className="p-4">{r.marks}</td><td className="p-4 font-bold text-accent-deep">{r.grade ?? "—"}</td><td className="p-4 text-muted-foreground">{r.remarks ?? ""}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
