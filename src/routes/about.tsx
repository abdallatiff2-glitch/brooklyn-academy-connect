import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHero } from "@/components/SiteLayout";
import girl from "@/assets/g2.jpg.asset.json";
import hiring from "@/assets/hiring.jpg.asset.json";
import { SCHOOL, waLink } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "About Brooklyn Academy — Our Story & Team" },
      { name: "description", content: "Meet the leaders and teachers of Brooklyn Academy, a hybrid elementary school on Kampala–Mityana Road." },
      { property: "og:title", content: "About Brooklyn Academy" },
      { property: "og:description", content: "Our mission, values and the team behind Brooklyn Academy Uganda." },
    ],
  }),
  component: About,
});

const team = [
  ["Abdalla Tiff", "Director"], ["Rose Nabasirye", "Headteacher"], ["Brenda Kasirye", "Class Teacher"], ["Ruth Nyiteera", "Class Teacher"],
  ["Hafswa Nakandi", "Class Teacher"], ["Gorrety Anna Amongin", "Class Teacher"], ["Sarah Aguti", "Class Teacher"], ["Hellen Clowi Bainomugisha", "Class Teacher"],
];

function About() {
  return (
    <SiteLayout>
      <PageHero eyebrow="About us" title="Nurturing disciplined, academically sound global citizens" text="Brooklyn Academy is an elementary school offering a hybrid teaching approach that combines the local curriculum with international teaching modules, in an ambient environment along Kampala – Mityana Road." />
      <section className="container-x grid gap-6 py-20 md:grid-cols-3">
        {[["Mission", "To prepare learners not just for the next grade, but for the next stage of their lives."], ["Vision", "Confident, responsible, reflective and innovative global citizens."], ["Motto", "Strive and Shine — every child, every day."]].map(([t, d]) => (
          <div key={t} className="rounded-2xl border bg-card p-8">
            <h3 className="text-2xl font-bold text-primary">{t}</h3>
            <p className="mt-3 text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>
      <section className="container-x pb-20"><img src={girl.url} alt="Brooklyn Academy pupil" loading="lazy" className="aspect-[16/7] w-full rounded-3xl object-cover shadow-soft" /></section>
      <section className="bg-secondary py-20">
        <div className="container-x">
          <p className="eyebrow">Meet our experts</p>
          <h2 className="mt-3 text-4xl font-bold text-primary">Leaders & teachers</h2>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {team.map(([n, r]) => (
              <div key={n} className="rounded-2xl bg-card p-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary font-display text-xl font-bold text-primary-foreground">
                  {n!.split(" ").map((x) => x[0]).slice(0, 2).join("")}
                </div>
                <div className="mt-4 font-bold text-primary">{n}</div>
                <div className="text-sm text-primary">{r}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="container-x grid items-center gap-10 py-20 md:grid-cols-2">
        <img src={hiring.url} alt="We are hiring class teachers for Primary One and Two" loading="lazy" className="w-full rounded-3xl shadow-soft" />
        <div>
          <p className="eyebrow">Careers</p>
          <h2 className="mt-3 text-4xl font-bold text-primary">We are hiring class teachers</h2>
          <p className="mt-4 text-muted-foreground">We're looking for Primary One and Primary Two class teachers with a strong command of English. Send your CV to {SCHOOL.email} or reach us on {SCHOOL.phone}.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`mailto:${SCHOOL.email}?subject=Class%20Teacher%20Application`} className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground">Email your CV</a>
            <a href={waLink("Hello, I'm interested in the class teacher vacancy.")} target="_blank" rel="noreferrer" className="rounded-full bg-whatsapp px-6 py-3 font-bold text-whatsapp-foreground">Ask on WhatsApp</a>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
