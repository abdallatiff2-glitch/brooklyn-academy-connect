import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { SiteLayout, PageHero } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { waLink } from "@/lib/site";

export const Route = createFileRoute("/admissions")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Apply Online — Brooklyn Academy Admissions" },
      { name: "description", content: "Enrol your child at Brooklyn Academy Uganda. Submit an online application in minutes." },
      { property: "og:title", content: "Apply to Brooklyn Academy" },
      { property: "og:description", content: "Online admissions for pre-primary and primary classes." },
    ],
  }),
  component: Admissions,
});

const CLASSES = ["Baby Class", "Middle Class", "Top Class", "P1", "P2", "P3", "P4", "P5", "P6", "P7"];

const schema = z.object({
  child_name: z.string().trim().min(2, "Enter the child's name").max(120),
  date_of_birth: z.string().optional(),
  class_applying: z.string().min(1, "Choose a class"),
  parent_name: z.string().trim().min(2, "Enter parent/guardian name").max(120),
  phone: z.string().trim().min(7, "Enter a valid phone").max(20),
  email: z.string().trim().email("Invalid email").max(255).or(z.literal("")),
  previous_school: z.string().trim().max(160),
  notes: z.string().trim().max(1000),
});

const field = "w-full rounded-xl border border-input bg-card px-4 py-3 outline-none focus:ring-2 focus:ring-ring";

function Admissions() {
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const parsed = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setErr(parsed.error.issues[0]?.message ?? "Invalid input");
    setBusy(true);
    const d = parsed.data;
    const { error } = await supabase.from("applications").insert({
      ...d,
      date_of_birth: d.date_of_birth || null,
      email: d.email || null,
      previous_school: d.previous_school || null,
      notes: d.notes || null,
    });
    setBusy(false);
    if (error) return setErr("Could not submit. Please try again or WhatsApp us.");
    setDone(d.child_name);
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
          <form onSubmit={submit} className="grid gap-4 rounded-3xl bg-card p-6 shadow-soft sm:grid-cols-2 md:p-10">
            <h2 className="text-2xl font-bold text-primary sm:col-span-2">Learner details</h2>
            <input name="child_name" placeholder="Child's full name *" className={field} />
            <input name="date_of_birth" type="date" className={field} aria-label="Date of birth" />
            <select name="class_applying" defaultValue="" className={field}>
              <option value="" disabled>Class applying for *</option>
              {CLASSES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input name="previous_school" placeholder="Previous school" className={field} />
            <h2 className="mt-4 text-2xl font-bold text-primary sm:col-span-2">Parent / guardian</h2>
            <input name="parent_name" placeholder="Full name *" className={field} />
            <input name="phone" placeholder="Phone number *" className={field} />
            <input name="email" type="email" placeholder="Email" className={`${field} sm:col-span-2`} />
            <textarea name="notes" placeholder="Anything we should know?" rows={4} className={`${field} sm:col-span-2`} />
            {err && <p className="text-sm font-semibold text-destructive sm:col-span-2">{err}</p>}
            <button disabled={busy} className="rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground hover:opacity-90 disabled:opacity-60 sm:col-span-2">{busy ? "Submitting…" : "Submit application"}</button>
          </form>
        )}
        <aside className="space-y-4">
          <div className="rounded-2xl bg-secondary p-6 text-secondary-foreground">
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
