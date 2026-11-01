import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Staff Admin — Brooklyn Academy" },
      { name: "description", content: "Staff area for managing results and applications." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Brooklyn Academy Staff Admin" },
      { property: "og:description", content: "Manage results and applications." },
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
  const { user, isAdmin, loading } = useAuth();
  const [tab, setTab] = useState<"results" | "apps">("results");
  if (loading) return <SiteLayout><p className="container-x py-16">Loading…</p></SiteLayout>;
  if (!user || !isAdmin) return (
    <SiteLayout><div className="container-x py-20 text-center"><h1 className="text-3xl font-bold text-primary">Staff only</h1><p className="mt-2 text-muted-foreground">Sign in with a staff account to continue.</p><Link to="/portal" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">Go to sign in</Link></div></SiteLayout>
  );
  return (
    <SiteLayout>
      <section className="container-x py-12">
        <h1 className="text-4xl font-bold text-primary">Staff admin</h1>
        <div className="mt-6 flex gap-2">
          {(["results", "apps"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === t ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{t === "results" ? "Enter results" : "Applications"}</button>
          ))}
        </div>
        {tab === "results" ? <ResultsAdmin /> : <AppsAdmin />}
      </section>
    </SiteLayout>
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
      {msg && <p className="text-sm font-semibold text-accent md:col-span-3">{msg}</p>}
      <button className="rounded-full bg-primary py-3 font-bold text-primary-foreground md:col-span-3">Save result</button>
    </form>
  );
}

function AppsAdmin() {
  const [apps, setApps] = useState<{ id: string; child_name: string; class_applying: string; parent_name: string; phone: string; email: string | null; created_at: string; status: string }[]>([]);
  useEffect(() => { supabase.from("applications").select("*").order("created_at", { ascending: false }).then(({ data }) => setApps(data ?? [])); }, []);
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl bg-card shadow-soft">
      <table className="w-full text-left text-sm">
        <thead className="bg-primary text-primary-foreground"><tr><th className="p-3">Child</th><th className="p-3">Class</th><th className="p-3">Parent</th><th className="p-3">Phone</th><th className="p-3">Date</th></tr></thead>
        <tbody>
          {apps.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No applications yet.</td></tr>}
          {apps.map((a) => (
            <tr key={a.id} className="border-t">
              <td className="p-3 font-semibold">{a.child_name}</td><td className="p-3">{a.class_applying}</td><td className="p-3">{a.parent_name}</td>
              <td className="p-3"><a className="text-whatsapp font-bold" href={`https://wa.me/${a.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{a.phone}</a></td>
              <td className="p-3 text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
