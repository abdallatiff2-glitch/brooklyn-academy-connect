import { createFileRoute } from "@tanstack/react-router";
import { Baby, School, Palette, Trophy, Monitor, Music } from "lucide-react";
import { SiteLayout, PageHero } from "@/components/SiteLayout";
import cls from "@/assets/g5.jpg.asset.json";

export const Route = createFileRoute("/academics")({
  head: () => ({
    meta: [
      { title: "Academics & Facilities — Brooklyn Academy" },
      { name: "description", content: "Pre-primary and primary programmes, creative arts, sports and modern facilities at Brooklyn Academy Uganda." },
      { property: "og:title", content: "Academics at Brooklyn Academy" },
      { property: "og:description", content: "Hybrid curriculum from pre-primary through primary, with arts, sports and more." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Academics,
});

const items = [
  { icon: Baby, t: "Pre-Primary", d: "KGI Dewey, KGII Plato and KGIII Aristotle — play-based foundations in literacy, numeracy and social skills." },
  { icon: School, t: "Primary", d: "GI Socrates and GII Hobbes through G7 — the Ugandan curriculum enriched with international modules and project-based learning." },
  { icon: Palette, t: "Creative Arts", d: "Drawing, painting, craft and Creativity Day — learning is fun at Brooklyn." },
  { icon: Trophy, t: "Sports & Games", d: "Our soccer academy, athletics and the annual Media Sports Gala." },
  { icon: Monitor, t: "Digital Learning", d: "Hybrid lessons and 600+ learning videos to support every learner." },
  { icon: Music, t: "Clubs & Culture", d: "Music, dance, drama and debate building confident voices." },
];

function Academics() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Academics" title="A hybrid curriculum for real life" text="Our learners are trained to be confident, responsible, reflective and innovative — fully engaged in skills required of global citizens." />
      <section className="container-x grid gap-5 py-20 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <div key={i.t} className="rounded-2xl border bg-card p-7 transition hover:shadow-soft">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary"><i.icon className="h-6 w-6 text-accent-deep" /></div>
            <h3 className="mt-5 text-xl font-bold text-primary">{i.t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{i.d}</p>
          </div>
        ))}
      </section>
      <section className="container-x pb-16"><img src={cls.url} alt="Pupils learning in class" loading="lazy" className="h-auto w-full rounded-3xl shadow-soft" /></section>
      <section className="bg-secondary py-16">
        <div className="container-x">
          <h2 className="text-3xl font-bold text-primary">School hours</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[["Monday – Friday", "7:00 AM – 5:30 PM"], ["Saturday – Sunday", "By appointment"], ["Public holidays", "Closed"]].map(([a, b]) => (
              <div key={a} className="rounded-2xl bg-card p-6"><div className="text-sm text-muted-foreground">{a}</div><div className="mt-1 font-bold text-primary">{b}</div></div>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
