import { useEffect, useState, type FormEvent } from "react";
import { Plus, Pencil, Trash2, X, MessageCircle, Search, KeyRound } from "lucide-react";
import { z } from "zod";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { CLASSES } from "@/lib/classes";
import { createStudentAccount, resetStudentPassword } from "@/lib/student-accounts.functions";
import { schoolUsernameSchema } from "@/lib/student-login";

type Student = Tables<"students">;
type StudentRow = Student & { profiles: { username: string | null } | null };
export type StudentPrefill = Partial<Pick<Student, "full_name" | "student_class" | "parent_name" | "parent_phone" | "parent_email" | "date_of_birth" | "notes" | "application_id">>;

const field = "w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";
function Field({ title, children }: { title: string; children: React.ReactNode }) { return <label className="grid gap-1 text-sm font-semibold">{title}{children}</label>; }

const studentSchema = z.object({
  full_name: z.string().trim().min(2, "Enter the student's name").max(120),
  student_class: z.string().min(1, "Choose a class"),
  date_of_birth: z.string().optional(),
  parent_name: z.string().trim().max(120),
  parent_phone: z.string().trim().max(20),
  parent_email: z.string().trim().email("Invalid email").max(255).or(z.literal("")),
  health_notes: z.string().trim().max(1000),
  emergency_contact: z.string().trim().max(160),
  residence: z.string().trim().max(160),
  notes: z.string().trim().max(1000),
});

const loginSchema = z.object({
  login_username: schoolUsernameSchema,
  login_password: z.string().min(8, "Use at least 8 characters for the password").max(72),
});

export function StudentsAdmin({ prefill, onPrefillUsed }: { prefill: StudentPrefill | null; onPrefillUsed: () => void }) {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [editor, setEditor] = useState<{ student?: StudentRow; prefill?: StudentPrefill } | null>(null);
  const [createLogin, setCreateLogin] = useState(true);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const createAccount = useServerFn(createStudentAccount);
  const resetAccountPassword = useServerFn(resetStudentPassword);

  async function load() {
    const { data, error: err } = await supabase.from("students").select("*, profiles(username)").order("full_name");
    if (err) setError(err.message);
    else setStudents((data as StudentRow[]) ?? []);
    setLoading(false);
  }
  useEffect(() => { void load(); }, []);

  // An application was admitted from the Applications tab: open a pre-filled form.
  useEffect(() => {
    if (prefill) { setEditor({ prefill }); onPrefillUsed(); }
  }, [prefill, onPrefillUsed]);

  useEffect(() => {
    setCreateLogin(!editor?.student?.profile_id);
  }, [editor]);

  const visible = students.filter(s =>
    (!classFilter || s.student_class === classFilter) &&
    `${s.full_name} ${s.parent_name} ${s.parent_phone}`.toLowerCase().includes(search.toLowerCase()));

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError(""); setBusy(true);
    let savedForRetry: StudentRow | null = null;
    try {
      const parsed = studentSchema.safeParse(values);
      if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the student details."); return; }
      const d = parsed.data;
      const data = {
        ...d,
        date_of_birth: d.date_of_birth || null,
        application_id: editor.student?.application_id ?? editor.prefill?.application_id ?? null,
      };
      const result = editor.student
        ? await supabase.from("students").update(data).eq("id", editor.student.id).select("*, profiles(username)").single()
        : await supabase.from("students").insert(data).select("*, profiles(username)").single();
      if (result.error) throw result.error;
      const saved = result.data as StudentRow;
      savedForRetry = saved;
      if (data.application_id && !editor.student) {
        await supabase.from("applications").update({ status: "admitted" }).eq("id", data.application_id);
      }
      await load();

      let successMessage = "Student saved.";
      if (createLogin && !saved.profile_id) {
        const credentials = loginSchema.safeParse(values);
        if (!credentials.success) throw new Error(credentials.error.issues[0]?.message ?? "Check the login details.");
        const account = await createAccount({ data: {
          studentId: saved.id,
          username: credentials.data.login_username,
          password: credentials.data.login_password,
        } });
        successMessage = `Student saved. Portal login created for ${account.username}; give the student the password you set.`;
        await load();
      }
      const newPassword = values["reset_password"];
      if (saved.profile_id && typeof newPassword === "string" && newPassword) {
        const parsedPassword = loginSchema.shape.login_password.safeParse(newPassword);
        if (!parsedPassword.success) throw new Error(parsedPassword.error.issues[0]?.message ?? "Check the new password.");
        await resetAccountPassword({ data: { studentId: saved.id, password: parsedPassword.data } });
        successMessage = "Student saved and the portal password was reset.";
      }
      setEditor(null); setMsg(successMessage);
    } catch (err) {
      if (savedForRetry) setEditor({ student: savedForRetry });
      const detail = err instanceof Error ? err.message : (err as { message?: string }).message ?? "Unable to save. Please try again.";
      setError(savedForRetry ? `The student record was saved, but the login was not created: ${detail}` : detail);
    } finally { setBusy(false); }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this student record? This cannot be undone.")) return;
    setBusy(true); setError("");
    const result = await supabase.from("students").delete().eq("id", id);
    if (result.error) setError(result.error.message); else { setMsg("Student deleted."); await load(); }
    setBusy(false);
  }

  const editing = editor?.student;
  const base = editing ?? editor?.prefill;

  return <div className="mt-8 space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="eyebrow">Student records</p><h2 className="mt-1 text-2xl font-bold text-primary">Students</h2></div>
      <Button onClick={() => { setError(""); setMsg(""); setEditor({}); }}><Plus />Add student</Button>
    </div>
    <div className="flex flex-wrap items-end gap-3">
      <Field title="Class"><select aria-label="Filter by class" className={field} value={classFilter} onChange={e => setClassFilter(e.target.value)}><option value="">All classes</option>{CLASSES.map(c => <option key={c}>{c}</option>)}</select></Field>
      <div className="min-w-40 flex-1"><Field title="Search"><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input className={`${field} pl-9`} value={search} onChange={e => setSearch(e.target.value)} placeholder="Student, parent or phone" /></div></Field></div>
    </div>
    {msg && <p role="status" className="text-sm font-semibold text-primary">{msg}</p>}
    {error && !editor && <p role="alert" className="text-sm text-destructive">{error}<Button variant="link" onClick={() => void load()}>Retry</Button></p>}
    {loading ? <p className="py-8 text-muted-foreground">Loading students…</p> : (
      <div className="overflow-x-auto rounded-2xl bg-card shadow-soft"><table className="w-full text-left text-sm">
        <thead className="bg-primary text-primary-foreground"><tr>{["Student", "Class", "Parent / phone", "Residence", "Portal login", ""].map((h, i) => <th key={i} className="p-3 whitespace-nowrap">{h}</th>)}</tr></thead>
        <tbody>
          {visible.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No students yet. Add one, or admit an applicant from the Applications tab.</td></tr>}
          {visible.map(s => <tr key={s.id} className="border-t">
            <td className="p-3 font-semibold">{s.full_name}{s.date_of_birth && <span className="block text-xs font-normal text-muted-foreground">Born {s.date_of_birth}</span>}{s.health_notes && <span className="block text-xs font-normal text-muted-foreground">Health: {s.health_notes}</span>}</td>
            <td className="p-3 whitespace-nowrap">{s.student_class}</td>
            <td className="p-3">{s.parent_name || "—"}{s.parent_phone && <a className="block text-xs font-bold text-whatsapp" href={`https://wa.me/${s.parent_phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><MessageCircle className="mr-1 inline h-3 w-3" />{s.parent_phone}</a>}{s.emergency_contact && <span className="block text-xs text-muted-foreground">Emergency: {s.emergency_contact}</span>}</td>
            <td className="p-3">{s.residence || "—"}</td>
            <td className="p-3 text-xs">{s.profile_id ? <span className="font-semibold text-primary">{s.profiles?.username ?? "Login created"}</span> : <span className="text-muted-foreground">No login</span>}</td>
            <td className="p-3"><div className="flex"><Button size="icon" variant="ghost" aria-label={`Edit ${s.full_name}`} title="Edit student" onClick={() => { setError(""); setMsg(""); setEditor({ student: s }); }}><Pencil /></Button><Button disabled={busy} size="icon" variant="ghost" aria-label={`Delete ${s.full_name}`} title="Delete student" onClick={() => void remove(s.id)}><Trash2 /></Button></div></td>
          </tr>)}
        </tbody>
      </table></div>
    )}
    {editor && <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4" onClick={() => { if (!busy) setEditor(null); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="student-dialog-title" className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-lg bg-background p-6 shadow-soft" onClick={e => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between gap-3"><h3 id="student-dialog-title" className="text-xl font-bold text-primary">{editing ? "Edit student" : "Add student"}</h3><Button disabled={busy} variant="ghost" size="icon" aria-label="Close" onClick={() => setEditor(null)}><X /></Button></div>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field title="Student full name"><input required name="full_name" defaultValue={base?.full_name ?? ""} className={field} /></Field></div>
          <Field title="Class"><select required name="student_class" defaultValue={base?.student_class ?? ""} className={field}><option value="" disabled>Select class</option>{CLASSES.map(c => <option key={c}>{c}</option>)}</select></Field>
          <Field title="Date of birth"><input type="date" name="date_of_birth" defaultValue={base?.date_of_birth ?? ""} className={field} /></Field>
          <Field title="Parent / guardian name"><input name="parent_name" defaultValue={base?.parent_name ?? ""} className={field} /></Field>
          <Field title="Parent phone"><input name="parent_phone" defaultValue={base?.parent_phone ?? ""} className={field} /></Field>
          <div className="sm:col-span-2"><Field title="Parent email"><input type="email" name="parent_email" defaultValue={base?.parent_email ?? ""} className={field} /></Field></div>
          <Field title="Emergency contact"><input name="emergency_contact" defaultValue={editing?.emergency_contact ?? ""} placeholder="Name & phone" className={field} /></Field>
          <Field title="Residence"><input name="residence" defaultValue={editing?.residence ?? ""} placeholder="Village / area" className={field} /></Field>
          <div className="sm:col-span-2"><Field title="Health records"><textarea name="health_notes" rows={2} defaultValue={editing?.health_notes ?? ""} placeholder="Allergies, conditions, medication…" className={field} /></Field></div>
          <div className="sm:col-span-2"><Field title="Notes"><textarea name="notes" rows={2} defaultValue={base?.notes ?? ""} className={field} /></Field></div>

          <div className="rounded-2xl bg-secondary/60 p-4 sm:col-span-2">
            <div className="flex items-start gap-3"><KeyRound className="mt-1 h-5 w-5 shrink-0 text-primary" /><div><h4 className="font-bold text-primary">Student portal login</h4><p className="mt-1 text-xs text-muted-foreground">Create the credentials here, then give them privately to the student or parent.</p></div></div>
            {editing?.profile_id ? <div className="mt-3 grid items-end gap-3 sm:grid-cols-2">
              <p className="text-sm font-semibold text-primary">Username: {editing.profiles?.username ?? "Connected account"}</p>
              <Field title="Reset password (optional)"><input name="reset_password" type="password" minLength={8} autoComplete="new-password" placeholder="Leave blank to keep current password" className={field} /></Field>
            </div> : <>
              <label className="mt-3 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={createLogin} onChange={e => setCreateLogin(e.target.checked)} />Create a portal login for this student</label>
              {createLogin && <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field title="School username"><input name="login_username" required minLength={3} maxLength={32} autoComplete="off" autoCapitalize="none" placeholder="e.g. jane.nakato" className={field} /></Field>
                <Field title="Temporary password"><input name="login_password" type="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" className={field} /></Field>
              </div>}
            </>}
          </div>
          {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
          <div className="flex justify-end gap-2 sm:col-span-2"><Button type="button" disabled={busy} variant="outline" onClick={() => setEditor(null)}>Cancel</Button><Button disabled={busy} type="submit">{busy ? "Saving…" : createLogin && !editing?.profile_id ? "Save student & create login" : "Save student"}</Button></div>
        </form>
      </section>
    </div>}
  </div>;
}
