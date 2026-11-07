import { useEffect, useState, type FormEvent } from "react";
import { Plus, Pencil, Trash2, X, Wallet, Receipt, Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { CLASSES } from "@/lib/classes";
import { feeBalance, feeSchema, paymentSchema, expenseSchema, localDate, ugx } from "@/lib/finance";

type Fee = Tables<"fee_accounts">;
type Payment = Tables<"fee_payments">;
type Expense = Tables<"school_expenses">;
type Editor = { kind: "fee"; fee?: Fee } | { kind: "payment"; fee: Fee; payment?: Payment } | { kind: "expense"; expense?: Expense };
const field = "w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";
function Field({ title, children }: { title: string; children: React.ReactNode }) { return <label className="grid gap-1 text-sm font-semibold">{title}{children}</label>; }

export function FinanceAdmin() {
  const [fees, setFees] = useState<Fee[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [students, setStudents] = useState<Tables<"profiles">[]>([]);
  const [view, setView] = useState<"fees" | "expenses">("fees");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    const [f, p, e, s] = await Promise.all([
      supabase.from("fee_accounts").select("*").order("student_name"),
      supabase.from("fee_payments").select("*").order("paid_on", { ascending: false }),
      supabase.from("school_expenses").select("*").order("spent_on", { ascending: false }),
      supabase.from("profiles").select("*").order("full_name"),
    ]);
    const problem = f.error || p.error || e.error || s.error;
    if (problem) setError(problem.message);
    else { setFees(f.data ?? []); setPayments(p.data ?? []); setExpenses(e.data ?? []); setStudents(s.data ?? []); }
    setLoading(false);
  }
  useEffect(() => { void load(); }, []);
  const visibleFees = fees.filter(f => (!year || f.year === Number(year)) && (!term || f.term === term) && `${f.student_name} ${f.student_class}`.toLowerCase().includes(search.toLowerCase()));
  const periodFees = fees.filter(f => (!year || f.year === Number(year)) && (!term || f.term === term));
  const visibleExpenses = expenses.filter(e => (!year || e.spent_on.startsWith(year)) && `${e.description} ${e.category} ${e.payee}`.toLowerCase().includes(search.toLowerCase()));
  const totalExpenses = expenses.filter(e => !year || e.spent_on.startsWith(year)).reduce((sum, e) => sum + Number(e.amount), 0);
  const totals = periodFees.reduce((t, f) => { const b = feeBalance(Number(f.amount_due), payments.filter(p => p.fee_account_id === f.id)); return { due: t.due + Number(f.amount_due), paid: t.paid + b.paid, balance: t.balance + b.balance, credit: t.credit + b.credit }; }, { due: 0, paid: 0, balance: 0, credit: 0 });
  const activeFee = fees.find(f => f.id === selected);

  function open(next: Editor) { setError(""); setMsg(""); setEditor(next); }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setError(""); setBusy(true);
    try {
      if (editor.kind === "fee") {
        const parsed = feeSchema.safeParse(values);
        if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the fee details."); return; }
        const data = { ...parsed.data, student_id: String(values["student_id"] || "") || null };
        const result = editor.fee ? await supabase.from("fee_accounts").update(data).eq("id", editor.fee.id) : await supabase.from("fee_accounts").insert(data);
        if (result.error) throw result.error;
      } else if (editor.kind === "payment") {
        const parsed = paymentSchema.safeParse(values);
        if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the payment details."); return; }
        const data = { ...parsed.data, fee_account_id: editor.fee.id };
        const result = editor.payment ? await supabase.from("fee_payments").update(data).eq("id", editor.payment.id) : await supabase.from("fee_payments").insert(data);
        if (result.error) throw result.error;
      } else {
        const parsed = expenseSchema.safeParse(values);
        if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the expense details."); return; }
        const result = editor.expense ? await supabase.from("school_expenses").update(parsed.data).eq("id", editor.expense.id) : await supabase.from("school_expenses").insert(parsed.data);
        if (result.error) throw result.error;
      }
      setEditor(null); setMsg("Record saved."); await load();
    } catch (err) { setError(err instanceof Error ? err.message : (err as { message?: string }).message ?? "Unable to save. Please try again."); }
    finally { setBusy(false); }
  }
  async function remove(table: "fee_payments" | "school_expenses", id: string) {
    if (!window.confirm("Delete this record? This cannot be undone.")) return;
    setBusy(true); setError("");
    const result = await supabase.from(table).delete().eq("id", id);
    if (result.error) setError(result.error.message); else { setMsg("Record deleted."); await load(); }
    setBusy(false);
  }

  return <div className="mt-8 space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">School accounts · UGX</p><h2 className="mt-1 text-2xl font-bold text-primary">Fees & expenses</h2></div><div className="flex gap-2"><Button variant={view === "fees" ? "default" : "outline"} onClick={() => { setView("fees"); setSearch(""); }}>School fees</Button><Button variant={view === "expenses" ? "default" : "outline"} onClick={() => { setView("expenses"); setSearch(""); }}>Expenses</Button></div></div>
    <div className="grid gap-4 border-y py-5 sm:grid-cols-2 lg:grid-cols-4">
      {[{ name: "Fees billed", amount: totals.due, Icon: Receipt }, { name: "Payments received", amount: totals.paid, Icon: Banknote }, { name: "Outstanding balance", amount: totals.balance, Icon: Wallet }, { name: "Expenses · calendar year", amount: totalExpenses, Icon: Receipt }].map(({ name, amount, Icon }) => <div key={name}><p className="flex items-center gap-2 text-sm text-muted-foreground"><Icon size={16} />{name}</p><p className="mt-2 break-words text-xl font-bold text-primary">{ugx(amount)}</p></div>)}
    </div>
    {totals.credit > 0 && <p className="text-sm text-primary">Student credits: {ugx(totals.credit)}</p>}
    <div className="flex flex-wrap items-end gap-3"><Field title="Year"><input aria-label="Finance year" type="number" className={`${field} max-w-32`} value={year} onChange={e => setYear(e.target.value)} /></Field>{view === "fees" && <Field title="Term"><select className={field} value={term} onChange={e => setTerm(e.target.value)}><option value="">All terms</option>{["Term 1", "Term 2", "Term 3"].map(t => <option key={t}>{t}</option>)}</select></Field>}<div className="min-w-40 flex-1"><Field title="Search"><input className={field} value={search} onChange={e => setSearch(e.target.value)} placeholder={view === "fees" ? "Student or class" : "Expense, category or payee"} /></Field></div><Button onClick={() => open(view === "fees" ? { kind: "fee" } : { kind: "expense" })}><Plus />{view === "fees" ? "Add fee account" : "Add expense"}</Button></div>
    {msg && <p role="status" className="text-sm font-semibold text-primary">{msg}</p>}{error && !editor && <p role="alert" className="text-sm text-destructive">{error}<Button variant="link" onClick={() => void load()}>Retry</Button></p>}
    {loading ? <p className="py-8 text-muted-foreground">Loading accounts…</p> : view === "fees" ? <>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-secondary"><tr>{["Student", "Class / term", "Fees due", "Paid", "Balance", ""].map((h, i) => <th className="p-3 whitespace-nowrap" key={i}>{h}</th>)}</tr></thead><tbody>{visibleFees.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No fee accounts for this period.</td></tr>}{visibleFees.map(f => { const b = feeBalance(Number(f.amount_due), payments.filter(p => p.fee_account_id === f.id)); return <tr key={f.id} className="border-b"><td className="p-3 font-semibold">{f.student_name}</td><td className="p-3 whitespace-nowrap">{f.student_class}<span className="block text-xs text-muted-foreground">{f.year} · {f.term}</span></td><td className="p-3 whitespace-nowrap">{ugx(Number(f.amount_due))}</td><td className="p-3 whitespace-nowrap">{ugx(b.paid)}</td><td className="p-3 whitespace-nowrap font-semibold">{ugx(b.balance)}{b.credit > 0 && <span className="block text-xs text-muted-foreground">Credit {ugx(b.credit)}</span>}</td><td className="p-3"><div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => setSelected(selected === f.id ? null : f.id)}>Payments</Button><Button size="icon" variant="ghost" title="Edit fees" aria-label={`Edit fees for ${f.student_name}`} onClick={() => open({ kind: "fee", fee: f })}><Pencil /></Button></div></td></tr>; })}</tbody></table></div>
      {activeFee && <section className="border-t pt-5"><div className="flex flex-wrap justify-between gap-3"><h3 className="text-lg font-bold text-primary">Payments · {activeFee.student_name}</h3><Button onClick={() => open({ kind: "payment", fee: activeFee })}><Plus />Record payment</Button></div><div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-secondary"><tr>{["Date", "Amount", "Method", "Reference / notes", ""].map((h, i) => <th key={i} className="p-3">{h}</th>)}</tr></thead><tbody>{payments.filter(p => p.fee_account_id === activeFee.id).length === 0 && <tr><td colSpan={5} className="p-6 text-muted-foreground">No payments recorded.</td></tr>}{payments.filter(p => p.fee_account_id === activeFee.id).map(p => <tr key={p.id} className="border-b"><td className="p-3 whitespace-nowrap">{p.paid_on}</td><td className="p-3 whitespace-nowrap">{ugx(Number(p.amount))}</td><td className="p-3">{p.method}</td><td className="p-3">{p.reference}<span className="block text-muted-foreground">{p.notes}</span></td><td className="p-3"><div className="flex"><Button size="icon" variant="ghost" aria-label="Edit payment" title="Edit payment" onClick={() => open({ kind: "payment", fee: activeFee, payment: p })}><Pencil /></Button><Button disabled={busy} size="icon" variant="ghost" aria-label="Delete payment" title="Delete payment" onClick={() => void remove("fee_payments", p.id)}><Trash2 /></Button></div></td></tr>)}</tbody></table></div></section>}
    </> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-secondary"><tr>{["Date", "Expense", "Category", "Payee / reference", "Amount", ""].map((h, i) => <th key={i} className="p-3">{h}</th>)}</tr></thead><tbody>{visibleExpenses.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No expenses for this year.</td></tr>}{visibleExpenses.map(e => <tr key={e.id} className="border-b"><td className="p-3 whitespace-nowrap">{e.spent_on}</td><td className="p-3 font-semibold">{e.description}<span className="block text-xs font-normal text-muted-foreground">{e.notes}</span></td><td className="p-3">{e.category}</td><td className="p-3">{e.payee}<span className="block text-xs text-muted-foreground">{e.reference}</span></td><td className="p-3 whitespace-nowrap">{ugx(Number(e.amount))}</td><td className="p-3"><div className="flex"><Button size="icon" variant="ghost" aria-label="Edit expense" title="Edit expense" onClick={() => open({ kind: "expense", expense: e })}><Pencil /></Button><Button disabled={busy} size="icon" variant="ghost" aria-label="Delete expense" title="Delete expense" onClick={() => void remove("school_expenses", e.id)}><Trash2 /></Button></div></td></tr>)}</tbody></table></div>}
    {editor && <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4" onClick={() => { if (!busy) setEditor(null); }}><section role="dialog" aria-modal="true" aria-labelledby="finance-dialog-title" className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-lg bg-background p-6 shadow-soft" onClick={e => e.stopPropagation()}><div className="mb-5 flex items-center justify-between gap-3"><h3 id="finance-dialog-title" className="text-xl font-bold text-primary">{editor.kind === "fee" ? editor.fee ? "Edit fee account" : "Add fee account" : editor.kind === "payment" ? editor.payment ? "Edit payment" : "Record payment" : editor.expense ? "Edit expense" : "Add expense"}</h3><Button disabled={busy} variant="ghost" size="icon" aria-label="Close" onClick={() => setEditor(null)}><X /></Button></div><form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
      {editor.kind === "fee" ? <>
        <div className="sm:col-span-2"><Field title="Linked student account (optional)"><select name="student_id" defaultValue={editor.fee?.student_id ?? ""} className={field} onChange={e => { const s = students.find(s => s.id === e.target.value); const form = e.currentTarget.form; if (!s || !form) return; const name = form.elements.namedItem("student_name"); const cls = form.elements.namedItem("student_class"); if (name instanceof HTMLInputElement) name.value = s.full_name; if (cls instanceof HTMLSelectElement) cls.value = s.student_class ?? ""; }}><option value="">No linked account</option>{students.map(s => <option key={s.id} value={s.id}>{s.full_name || s.email}</option>)}</select></Field></div>
        <Field title="Student name"><input required name="student_name" defaultValue={editor.fee?.student_name} className={field} /></Field><Field title="Class"><select required name="student_class" defaultValue={editor.fee?.student_class ?? ""} className={field}><option value="" disabled>Select class</option>{CLASSES.map(c => <option key={c}>{c}</option>)}</select></Field>
        <Field title="Year"><input required type="number" name="year" min="2000" max="2100" defaultValue={editor.fee?.year ?? (year || new Date().getFullYear())} className={field} /></Field><Field title="Term"><select name="term" defaultValue={editor.fee?.term ?? (term || "Term 1")} className={field}>{["Term 1", "Term 2", "Term 3"].map(t => <option key={t}>{t}</option>)}</select></Field><Field title="Fees due (UGX)"><input required type="number" min="0" step="1" name="amount_due" defaultValue={editor.fee?.amount_due} className={field} /></Field>
      </> : editor.kind === "payment" ? <><p className="font-semibold sm:col-span-2">{editor.fee.student_name} · {editor.fee.term} {editor.fee.year}</p><Field title="Payment amount (UGX)"><input required type="number" name="amount" min="1" step="1" defaultValue={editor.payment?.amount} className={field} /></Field><Field title="Payment date"><input required type="date" name="paid_on" defaultValue={editor.payment?.paid_on ?? localDate()} className={field} /></Field><Field title="Payment method"><select name="method" defaultValue={editor.payment?.method ?? "Cash"} className={field}>{["Cash", "Mobile money", "Bank transfer", "Cheque"].map(m => <option key={m}>{m}</option>)}</select></Field><Field title="Receipt / transaction reference"><input name="reference" defaultValue={editor.payment?.reference} className={field} /></Field></> : <>
        <div className="sm:col-span-2"><Field title="Expense description"><input required name="description" defaultValue={editor.expense?.description} className={field} /></Field></div><Field title="Category"><select name="category" defaultValue={editor.expense?.category ?? "Supplies"} className={field}>{["Supplies", "Salaries", "Meals", "Utilities", "Transport", "Maintenance", "Other"].map(c => <option key={c}>{c}</option>)}</select></Field><Field title="Expense amount (UGX)"><input required type="number" min="1" step="1" name="amount" defaultValue={editor.expense?.amount} className={field} /></Field><Field title="Expense date"><input required type="date" name="spent_on" defaultValue={editor.expense?.spent_on ?? localDate()} className={field} /></Field><Field title="Payee"><input name="payee" defaultValue={editor.expense?.payee} className={field} /></Field><div className="sm:col-span-2"><Field title="Receipt / transaction reference"><input name="reference" defaultValue={editor.expense?.reference} className={field} /></Field></div>
      </>}
      <div className="sm:col-span-2"><Field title="Notes"><textarea name="notes" rows={2} defaultValue={editor.kind === "fee" ? editor.fee?.notes : editor.kind === "payment" ? editor.payment?.notes : editor.expense?.notes} className={field} /></Field></div>{error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}<div className="flex justify-end gap-2 sm:col-span-2"><Button type="button" disabled={busy} variant="outline" onClick={() => setEditor(null)}>Cancel</Button><Button disabled={busy} type="submit">{busy ? "Saving…" : "Save record"}</Button></div>
    </form></section></div>}
  </div>;
}
