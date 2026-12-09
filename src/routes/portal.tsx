import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { LogOut, GraduationCap, Download } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { deliverFile } from "@/lib/download";
import { usernameToEmail } from "@/lib/student-login";

export const Route = createFileRoute("/portal")({
  head: () => ({
    meta: [
      { title: "Student Portal — Brooklyn Academy Results" },
      { name: "description", content: "Sign in to view term results, marks and grades and download report cards at Brooklyn Academy." },
      { property: "og:title", content: "Brooklyn Academy Student Portal" },
      { property: "og:description", content: "Access results, marks and downloadable report cards securely online." },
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
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password") as string;
    setBusy(true); setMsg(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: usernameToEmail(username), password });
      if (error) setMsg("Wrong username or password. Please check the credentials provided by the school.");
    } catch {
      setMsg("Enter the school username exactly as it was given to you.");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-card p-8 shadow-soft">
      <GraduationCap className="h-10 w-10 text-accent-deep" />
      <h1 className="mt-3 text-3xl font-bold text-primary">Student Portal</h1>
      <p className="mt-1 text-sm text-muted-foreground">Sign in with the school username and password provided by the administration.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input value={username} onChange={e => setUsername(e.target.value)} name="username" required placeholder="School username" autoComplete="username" autoCapitalize="none" className={field} />
        <input name="password" type="password" required minLength={8} placeholder="Password" autoComplete="current-password" className={field} />
        {msg && <p role="alert" className="text-sm font-semibold text-accent-deep">{msg}</p>}
        <button disabled={busy} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-60">{busy ? "Please wait…" : "Sign in"}</button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">Need an account or a new password? Please ask the school administration.</p>
      <Link to="/admin" className="mt-4 block text-sm font-semibold text-primary hover:underline">Staff? Go to Admin login</Link>
    </div>
  );
}

type Result = { id: string; year: number; term: string; subject: string; marks: number; grade: string | null; remarks: string | null };

function Results({ userId, isAdmin }: { userId: string; isAdmin: boolean }) {
  const [profile, setProfile] = useState<{ full_name: string; student_class: string | null } | null>(null);
  const [rows, setRows] = useState<Result[]>([]);
  const [sel, setSel] = useState<string>("");
  const [reportBlob, setReportBlob] = useState<Blob | null>(null);
  const [reportError, setReportError] = useState("");

  useEffect(() => {
    supabase.from("profiles").select("full_name, student_class").eq("id", userId).maybeSingle().then(({ data }) => setProfile(data));
    supabase.from("results").select("*").eq("student_id", userId).order("year", { ascending: false }).then(({ data }) => setRows((data as Result[]) ?? []));
  }, [userId]);

  const periods = useMemo(() => Array.from(new Set(rows.map((r) => `${r.year} · ${r.term}`))), [rows]);
  const current = sel || periods[0] || "";
  const shown = rows.filter((r) => `${r.year} · ${r.term}` === current);
  const total = shown.reduce((s, r) => s + Number(r.marks), 0);
  const avg = shown.length ? (total / shown.length).toFixed(1) : "—";

  useEffect(() => {
    let cancelled = false;
    setReportBlob(null);
    setReportError("");
    const selected = rows.filter((r) => `${r.year} · ${r.term}` === current);
    const first = selected[0];
    if (!first) return;
    void import("@/lib/report-card").then(({ buildReportCard }) => buildReportCard({
      studentName: profile?.full_name || "Student",
      studentClass: profile?.student_class || "",
      year: first.year,
      term: first.term,
      results: selected,
    })).then(blob => {
      if (!cancelled) setReportBlob(blob);
    }).catch(() => {
      if (!cancelled) setReportError("The PDF could not be prepared. Please try again.");
    });
    return () => { cancelled = true; };
  }, [current, profile, rows]);

  function downloadReport() {
    if (!reportBlob) return;
    const first = shown[0];
    if (!first) return;
    const student = (profile?.full_name || "Student").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
    const term = first.term.replace(/[^a-z0-9]+/gi, "-");
    void deliverFile(reportBlob, `Brooklyn-Academy-${student}-${first.year}-${term}.pdf`);
  }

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
          <div className="mt-8 flex flex-wrap items-center gap-2">
            {periods.map((p) => (
              <button key={p} onClick={() => setSel(p)} className={`rounded-full px-4 py-2 text-sm font-bold ${p === current ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>{p}</button>
            ))}
            <button onClick={downloadReport} disabled={!reportBlob} className="flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-sm font-bold text-gold-foreground disabled:opacity-60 sm:ml-auto">
              <Download className="h-4 w-4" />{reportBlob ? "Download report card" : "Preparing report card…"}
            </button>
          </div>
          {reportError && <p role="alert" className="mt-2 text-sm text-destructive">{reportError}</p>}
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
