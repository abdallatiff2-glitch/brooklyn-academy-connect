import { createFileRoute, Link } from "@tanstack/react-router";
import { Fragment, useEffect, useState } from "react";
import { z } from "zod";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { FinanceAdmin } from "@/components/admin/FinanceAdmin";
import { StudentsAdmin, type StudentPrefill } from "@/components/admin/StudentsAdmin";
import { Button } from "@/components/ui/button";
import { canChangeAdministrator } from "@/lib/finance";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Staff Admin — Brooklyn Academy" },
      { name: "description", content: "Brooklyn Academy administration: results, applications, school fees, payments and expenses." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Brooklyn Academy Staff Admin" },
      { property: "og:description", content: "Manage results, applications, fee balances and school expenses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

const field = "w-full rounded-xl border border-input bg-card px-3 py-2 outline-none focus:ring-2 focus:ring-ring";

function gradeFor(m: number) {
  if (m >= 80) return "D1"; if (m >= 70) return "D2"; if (m >= 65) return "C3"; if (m >= 60) return "C4";
  if (m >= 55) return "C5"; if (m >= 50) return "C6"; if (m >= 45) return "P7"; if (m >= 40) return "P8"; return "F9";
}

const resultSchema = z.object({
  student_id: z.string().uuid("Choose a student"),
  year: z.coerce.number().int().min(2000).max(2100),
  term: z.string().min(1),
  subject: z.string().trim().min(2).max(60),
  marks: z.coerce.number().min(0).max(100),
  remarks: z.string().trim().max(200),
});

function Admin() {
  const { user, isAdmin, isStaff, loading } = useAuth();
  const [tab, setTab] = useState<"results" | "apps" | "accounts" | "finance" | "students">("results");
  const [studentPrefill, setStudentPrefill] = useState<StudentPrefill | null>(null);

  function admitApplicant(prefill: StudentPrefill) {
    setStudentPrefill(prefill);
    setTab("students");
  }
  if (loading) return <SiteLayout><p className="container-x py-16">Loading…</p></SiteLayout>;
  if (!user) return <SiteLayout><section className="container-x py-16"><AdminLogin /></section></SiteLayout>;
  if (!isStaff) return (
    <SiteLayout><div className="container-x py-20 text-center"><h1 className="text-3xl font-bold text-primary">Staff only</h1><p className="mt-2 text-muted-foreground">You're signed in as {user.email}, which doesn't have staff access.</p><button onClick={() => supabase.auth.signOut()} className="mt-6 inline-block rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">Sign out and use a staff account</button></div></SiteLayout>
  );
  return (
    <SiteLayout>
      <section className="container-x py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-4xl font-bold text-primary">{isAdmin ? "Administrator" : "Staff"} area</h1>
          <button onClick={() => supabase.auth.signOut()} className="rounded-full border px-4 py-2 text-sm font-semibold">Sign out</button>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {(isAdmin ? (["results", "apps", "students", "accounts", "finance"] as const) : (["results"] as const)).map((t) => (
            <Button key={t} onClick={() => setTab(t)} variant={tab === t ? "default" : "secondary"}>{t === "results" ? "Enter results" : t === "apps" ? "Applications" : t === "students" ? "Students" : t === "finance" ? "Fees & expenses" : "All accounts"}</Button>
          ))}
        </div>
        {tab === "results" || !isAdmin ? <ResultsAdmin /> : tab === "apps" ? <AppsAdmin onAdmit={admitApplicant} /> : tab === "students" ? <StudentsAdmin prefill={studentPrefill} onPrefillUsed={() => setStudentPrefill(null)} /> : tab === "finance" ? <FinanceAdmin /> : <AccountsAdmin selfId={user.id} />}
      </section>
    </SiteLayout>
  );
}

function AdminLogin() {
  const [mode, setMode] = useState<"in" | "setup">("in");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as { password: string; confirm?: string };
    setMsg(null);
    if (mode === "setup" && f.password !== f.confirm) return setMsg("Passwords do not match.");
    setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: f.password });
      if (error) setMsg(error.message === "Email not confirmed" ? "Please click the confirmation link in your email first." : "Wrong email or password. Use 'Forgot password?' if needed, or set up the account first.");
    } else {
      const { error } = await supabase.auth.signUp({
        email: email.trim(), password: f.password,
        options: { emailRedirectTo: `${window.location.origin}/admin`, data: { full_name: "School Administrator" } },
      });
      setMsg(error ? error.message : "Account created. Check your email inbox (and spam) for the confirmation link, then sign in here.");
      if (!error) setMode("in");
    }
    setBusy(false);
  }

  async function forgot() {
    if (!email.trim()) return setMsg("Type your staff email above first.");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
    setMsg(error ? error.message : "If that account exists, a reset link has been sent to your email.");
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-card p-8 shadow-soft">
      <p className="eyebrow">Staff area</p>
      <h1 className="mt-2 text-3xl font-bold text-primary">{mode === "in" ? "Admin login" : "Create an account"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{mode === "in" ? "Sign in with your staff email to manage results and applications." : "New accounts have student access. Only the main administrator can grant administrator access."}</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="Staff email" className={field} />
        <input name="password" type="password" required minLength={6} placeholder="Password" className={field} />
        {mode === "setup" && <input name="confirm" type="password" required minLength={6} placeholder="Confirm password" className={field} />}
        {msg && <p className="text-sm font-semibold text-accent-deep">{msg}</p>}
        <button disabled={busy} className="w-full rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-60">{busy ? "Please wait…" : mode === "in" ? "Sign in as admin" : "Create account"}</button>
      </form>
      {mode === "in" && <button onClick={forgot} className="mt-4 block text-sm font-semibold text-muted-foreground hover:underline">Forgot password?</button>}
      <button onClick={() => { setMode(mode === "in" ? "setup" : "in"); setMsg(null); }} className="mt-2 block text-sm font-semibold text-primary hover:underline">
        {mode === "in" ? "First time? Create an account" : "Already set up? Sign in"}
      </button>
      <Link to="/portal" className="mt-4 block text-xs text-muted-foreground hover:underline">Student or parent? Go to the Student Portal</Link>
    </div>
  );
}

function ResultsAdmin() {
  const [students, setStudents] = useState<{ id: string; full_name: string; student_class: string | null; email: string | null }[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { supabase.from("profiles").select("id, full_name, student_class, email").order("full_name").then(({ data }) => setStudents(data ?? [])); }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const p = resultSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!p.success) return setMsg(p.error.issues[0]?.message ?? "Invalid input");
    const { error } = await supabase.from("results").insert({ ...p.data, grade: gradeFor(p.data.marks), remarks: p.data.remarks || null });
    setMsg(error ? error.message : `Saved ${p.data.subject}: ${p.data.marks} (${gradeFor(p.data.marks)})`);
    if (!error) (form.elements.namedItem("subject") as HTMLInputElement).value = "";
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-3 rounded-3xl bg-card p-6 shadow-soft md:grid-cols-3">
      <select name="student_id" defaultValue="" className={`${field} md:col-span-3`}>
        <option value="" disabled>Select student</option>
        {students.map((s) => <option key={s.id} value={s.id}>{s.full_name || s.email} {s.student_class ? `(${s.student_class})` : ""}</option>)}
      </select>
      <input name="year" type="number" defaultValue={new Date().getFullYear()} className={field} />
      <select name="term" className={field}><option>Term 1</option><option>Term 2</option><option>Term 3</option></select>
      <input name="subject" placeholder="Subject (e.g. Mathematics)" className={field} />
      <input name="marks" type="number" min={0} max={100} placeholder="Marks /100" className={field} />
      <input name="remarks" placeholder="Remarks" className={`${field} md:col-span-2`} />
      {msg && <p className="text-sm font-semibold text-accent-deep md:col-span-3">{msg}</p>}
      <button className="rounded-full bg-primary py-3 font-bold text-primary-foreground md:col-span-3">Save result</button>
    </form>
  );
}

type Account = { id: string; full_name: string; email: string | null; username: string | null; student_class: string | null; created_at: string; role: string };
type Res = { id: string; year: number; term: string; subject: string; marks: number; grade: string | null };

function AccountsAdmin({ selfId }: { selfId: string }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [results, setResults] = useState<Res[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [isMain, setIsMain] = useState(false);
  const [mainIds, setMainIds] = useState<string[]>([]);
  const [changing, setChanging] = useState(false);

  async function load() {
    const [{ data: p }, { data: r }, { data: m }] = await Promise.all([
      supabase.from("profiles").select("id, full_name, email, username, student_class, created_at").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id, role"),
      supabase.from("main_administrators").select("user_id"),
    ]);
    setMainIds((m ?? []).map(a => a.user_id));
    setIsMain((m ?? []).some(a => a.user_id === selfId));
    const rank = ["admin", "staff", "student"];
    setAccounts((p ?? []).map((a) => {
      const mine = (r ?? []).filter((x) => x.user_id === a.id).map((x) => x.role as string);
      return { ...a, role: rank.find((k) => mine.includes(k)) ?? "student" };
    }));
  }
  useEffect(() => { load(); }, []);

  async function setRole(id: string, role: string) {
    setMsg(null);
    const account = accounts.find(a => a.id === id);
    if (!account || !canChangeAdministrator(isMain, account.role, role)) return setMsg("Only the main administrator can change administrators.");
    if (role !== "admin" && role !== "staff" && role !== "student") return;
    setChanging(true);
    const result = await supabase.rpc("set_account_role", { target_user: id, new_role: role });
    setMsg(result.error ? result.error.message : "Role updated.");
    await load();
    setChanging(false);
  }

  async function toggle(id: string) {
    if (open === id) return setOpen(null);
    setOpen(id);
    const { data } = await supabase.from("results").select("id, year, term, subject, marks, grade").eq("student_id", id).order("year", { ascending: false });
    setResults((data as Res[]) ?? []);
  }

  return (
    <div className="mt-6 space-y-3">
      {msg && <p className="text-sm font-semibold text-accent-deep">{msg}</p>}
      <div className="overflow-x-auto rounded-2xl bg-card shadow-soft">
        <table className="w-full text-left text-sm">
          <thead className="bg-primary text-primary-foreground"><tr><th className="p-3">Name</th><th className="p-3">Login</th><th className="p-3">Class</th><th className="p-3">Role</th><th className="p-3"></th></tr></thead>
          <tbody>
            {accounts.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No accounts yet.</td></tr>}
            {accounts.map((a) => (
              <Fragment key={a.id}>
                <tr key={a.id} className="border-t">
                  <td className="p-3 font-semibold">{a.full_name || "—"}</td>
                  <td className="p-3">{a.username ?? a.email ?? "—"}</td>
                  <td className="p-3">{a.student_class ?? ""}</td>
                  <td className="p-3">
                    <select aria-label={`Role for ${a.full_name || a.email}`} value={a.role} disabled={changing || a.id === selfId || mainIds.includes(a.id) || (!isMain && a.role === "admin")} onChange={(e) => setRole(a.id, e.target.value)} className="rounded-lg border border-input bg-card px-2 py-1">
                      <option value="student">Student</option><option value="staff">Staff</option>{(isMain || a.role === "admin") && <option value="admin">Administrator</option>}
                    </select>
                    {mainIds.includes(a.id) && <span className="mt-1 block text-xs text-muted-foreground">Main administrator</span>}
                  </td>
                  <td className="p-3"><button onClick={() => toggle(a.id)} className="font-bold text-primary hover:underline">{open === a.id ? "Hide" : "View results"}</button></td>
                </tr>
                {open === a.id && (
                  <tr key={a.id + "-r"} className="bg-secondary/40"><td colSpan={5} className="p-3">
                    {results.length === 0 ? <span className="text-muted-foreground">No results for this account.</span> : (
                      <ul className="grid gap-1 sm:grid-cols-2">{results.map((r) => <li key={r.id}>{r.year} · {r.term} — <b>{r.subject}</b>: {r.marks} ({r.grade ?? "—"})</li>)}</ul>
                    )}
                  </td></tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AppsAdmin({ onAdmit }: { onAdmit: (prefill: StudentPrefill) => void }) {
  const [apps, setApps] = useState<{ id: string; child_name: string; class_applying: string; parent_name: string; phone: string; email: string | null; date_of_birth: string | null; notes: string | null; created_at: string; status: string }[]>([]);
  useEffect(() => { supabase.from("applications").select("*").order("created_at", { ascending: false }).then(({ data }) => setApps(data ?? [])); }, []);
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl bg-card shadow-soft">
      <table className="w-full text-left text-sm">
        <thead className="bg-primary text-primary-foreground"><tr><th className="p-3">Child</th><th className="p-3">Class</th><th className="p-3">Parent</th><th className="p-3">Phone</th><th className="p-3">Date</th><th className="p-3"></th></tr></thead>
        <tbody>
          {apps.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">No applications yet.</td></tr>}
          {apps.map((a) => (
            <tr key={a.id} className="border-t">
              <td className="p-3 font-semibold">{a.child_name}</td><td className="p-3">{a.class_applying}</td><td className="p-3">{a.parent_name}</td>
              <td className="p-3"><a className="text-whatsapp font-bold" href={`https://wa.me/${a.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{a.phone}</a></td>
              <td className="p-3 text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</td>
              <td className="p-3">{a.status === "admitted" ? <span className="text-xs font-semibold text-muted-foreground">Admitted</span> : <button onClick={() => onAdmit({ full_name: a.child_name, student_class: a.class_applying, parent_name: a.parent_name, parent_phone: a.phone, parent_email: a.email ?? "", date_of_birth: a.date_of_birth ?? "", notes: a.notes ?? "", application_id: a.id })} className="font-bold text-primary hover:underline">Admit</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
