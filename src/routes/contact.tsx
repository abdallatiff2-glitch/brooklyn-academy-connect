import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { SiteLayout, PageHero } from "@/components/SiteLayout";
import { SCHOOL, waLink } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Contact Brooklyn Academy — Visit, Call or WhatsApp" },
      { name: "description", content: "Get in touch with Brooklyn Academy on Kampala–Mityana Road by phone, email or WhatsApp." },
      { property: "og:title", content: "Contact Brooklyn Academy" },
      { property: "og:description", content: "Call, email or message us directly on WhatsApp." },
    ],
  }),
  component: Contact,
});

const field = "w-full rounded-xl border border-input bg-card px-4 py-3 outline-none focus:ring-2 focus:ring-ring";

function Contact() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const text = `Hello Brooklyn Academy, my name is ${name.slice(0, 80)}. ${msg.slice(0, 800)}`;
  return (
    <SiteLayout>
      <PageHero eyebrow="Contact" title="We'd love to hear from you" text="Book a visit, ask a question, or chat with us instantly on WhatsApp." />
      <section className="container-x grid gap-10 py-16 md:grid-cols-2">
        <div className="space-y-4">
          {[[MapPin, "Location", SCHOOL.address], [Phone, "Phone", `${SCHOOL.phone} · Office ${SCHOOL.office}`], [Mail, "Email", SCHOOL.email], [Clock, "Hours", "Mon–Fri 7:00 AM – 5:30 PM · Weekends by appointment"]].map(([I, t, v]) => {
            const Icon = I as typeof MapPin;
            return (
              <div key={t as string} className="flex gap-4 rounded-2xl border bg-card p-5">
                <Icon className="h-6 w-6 shrink-0 text-primary" />
                <div><div className="font-bold text-primary">{t as string}</div><div className="text-sm text-muted-foreground">{v as string}</div></div>
              </div>
            );
          })}
        </div>
        <div className="rounded-3xl bg-card p-6 shadow-soft md:p-8">
          <h2 className="text-2xl font-bold text-primary">Message us on WhatsApp</h2>
          <p className="mt-2 text-sm text-muted-foreground">Your message opens directly in WhatsApp — we reply fast during school hours.</p>
          <div className="mt-6 space-y-4">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Your name" className={field} />
            <textarea value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={800} rows={5} placeholder="How can we help? (e.g. I'd like to book a visit)" className={field} />
            <a href={waLink(text)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-3 font-bold text-whatsapp-foreground hover:opacity-90"><MessageCircle className="h-5 w-5" /> Send on WhatsApp</a>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
