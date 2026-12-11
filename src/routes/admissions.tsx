import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { SiteLayout, PageHero } from "@/components/SiteLayout";
import { admissionSchema as schema } from "@/lib/admissions";
import { submitAdmission } from "@/lib/admissions.functions";
import { CLASSES } from "@/lib/classes";
import { waLink } from "@/lib/site";

export const Route = createFileRoute("/admissions")({
  head: () => ({
    meta: [
      { title: "Apply Online — Brooklyn Academy Admissions" },
      { name: "description", content: "Enrol your child at Brooklyn Academy Uganda. Submit an online application in minutes." },
      { property: "og:title", content: "Apply to Brooklyn Academy" },
      { property: "og:description", content: "Online admissions for pre-primary and primary classes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admissions,
});

const field = "w-full rounded-xl border border-input bg-card px-4 py-3 outline-none focus:ring-2 focus:ring-ring";

function AdmissionField({ name, error, wide, children }: { name: string; error: string | undefined; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      {children}
      {error && <p id={`${name}-error`} role="alert" className="mt-1 text-sm font-semibold text-destructive">{error}</p>}
    </div>
  );
}

function Admissions() {
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const inFlight = useRef(false);
  const send = useServerFn(submitAdmission);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setFieldErrors({});
    const parsed = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const name = issue.path[0];
        if (typeof name === "string" && !errors[name]) errors[name] = issue.message;
      }
      setFieldErrors(errors);
      const first = parsed.error.issues[0]?.path[0];
      if (typeof first === "string") {
        const control = e.currentTarget.elements.namedItem(first);
        if (control instanceof HTMLElement) control.focus();
      }
      return;
    }
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    const d = parsed.data;
    try {
      const res = await send({ data: d });
      if (!res.ok) return setErr(res.error ?? "Could not submit. Please try again or WhatsApp us.");
      setDone(d.child_name);
    } catch {
      setErr("Could not submit. Please try again or WhatsApp us.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <SiteLayout>
      <PageHero eyebrow="Admissions" title="Join the Brooklyn family" text="Fill in the form below and our admissions office will contact you within 2 working days." />
      <section className="container-x grid gap-10 py-16 lg:grid-cols-[1fr_320px]">
        {done ? (
          <div className="rounded-3xl bg-card p-10 text-center shadow-soft">
            <CheckCircle2 className="mx-auto h-14 w-14 text-whatsapp" />
            <h2 className="mt-4 text-3xl font-bold text-primary">Application received!</h2>
            <p className="mt-3 text-muted-foreground">Thank you — we've received {done}'s application and will be in touch soon.</p>
            <a href={waLink(`Hello, I just submitted an online application for ${done}.`)} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 font-bold text-whatsapp-foreground"><MessageCircle className="h-4 w-4" /> Follow up on WhatsApp</a>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-4 rounded-3xl bg-card p-6 shadow-soft sm:grid-cols-2 md:p-10">
            <h2 className="text-2xl font-bold text-primary sm:col-span-2">Learner details</h2>
            <AdmissionField name="child_name" error={fieldErrors["child_name"]}>
              <input name="child_name" placeholder="Child's full name *" className={field} required aria-invalid={!!fieldErrors["child_name"]} aria-describedby={fieldErrors["child_name"] ? "child_name-error" : undefined} />
            </AdmissionField>
            <AdmissionField name="date_of_birth" error={fieldErrors["date_of_birth"]}>
              <label htmlFor="admission-dob" className="mb-1 block text-sm text-muted-foreground">Date of birth *</label>
              <input id="admission-dob" name="date_of_birth" type="date" className={field} required aria-invalid={!!fieldErrors["date_of_birth"]} aria-describedby={fieldErrors["date_of_birth"] ? "date_of_birth-error" : undefined} />
            </AdmissionField>
            <AdmissionField name="class_applying" error={fieldErrors["class_applying"]}>
            <select name="class_applying" defaultValue="" className={field} required aria-label="Class applying for" aria-invalid={!!fieldErrors["class_applying"]} aria-describedby={fieldErrors["class_applying"] ? "class_applying-error" : undefined}>
              <option value="">Class applying for *</option>
              {CLASSES.map((c) => <option key={c}>{c}</option>)}
            </select>
            </AdmissionField>
            <AdmissionField name="previous_school" error={fieldErrors["previous_school"]}>
              <input name="previous_school" placeholder="Previous school" className={field} aria-invalid={!!fieldErrors["previous_school"]} aria-describedby={fieldErrors["previous_school"] ? "previous_school-error" : undefined} />
            </AdmissionField>
            <h2 className="mt-4 text-2xl font-bold text-primary sm:col-span-2">Parent / guardian</h2>
            <AdmissionField name="parent_name" error={fieldErrors["parent_name"]}>
              <input name="parent_name" placeholder="Full name *" className={field} required aria-invalid={!!fieldErrors["parent_name"]} aria-describedby={fieldErrors["parent_name"] ? "parent_name-error" : undefined} />
            </AdmissionField>
            <AdmissionField name="phone" error={fieldErrors["phone"]}>
              <input name="phone" type="tel" placeholder="Phone number *" className={field} required aria-invalid={!!fieldErrors["phone"]} aria-describedby={fieldErrors["phone"] ? "phone-error" : undefined} />
            </AdmissionField>
            <AdmissionField name="email" error={fieldErrors["email"]} wide>
              <input name="email" type="email" placeholder="Email" className={field} aria-invalid={!!fieldErrors["email"]} aria-describedby={fieldErrors["email"] ? "email-error" : undefined} />
            </AdmissionField>
            <AdmissionField name="notes" error={fieldErrors["notes"]} wide>
              <textarea name="notes" placeholder="Anything we should know?" rows={4} className={field} aria-invalid={!!fieldErrors["notes"]} aria-describedby={fieldErrors["notes"] ? "notes-error" : undefined} />
            </AdmissionField>
            {err && <p className="text-sm font-semibold text-destructive sm:col-span-2">{err}</p>}
            <button disabled={busy} className="rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground hover:opacity-90 disabled:opacity-60 sm:col-span-2">{busy ? "Submitting…" : "Submit application"}</button>
          </form>
        )}
        <aside className="space-y-4">
          <div className="rounded-2xl bg-primary p-6 text-primary-foreground">
            <h3 className="text-xl font-bold">How it works</h3>
            <ol className="mt-4 space-y-3 text-sm opacity-90">
              <li>1. Submit the online application</li>
              <li>2. We call to schedule a school visit</li>
              <li>3. Learner assessment & interview</li>
              <li>4. Admission letter & enrolment</li>
            </ol>
          </div>
          <a href={waLink("Hello, I have a question about admissions.")} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-whatsapp p-6 font-bold text-whatsapp-foreground"><MessageCircle /> Ask admissions on WhatsApp</a>
        </aside>
      </section>
    </SiteLayout>
  );
}
