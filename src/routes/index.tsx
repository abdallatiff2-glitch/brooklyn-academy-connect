import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Heart, Globe2, Palette, Calendar, Quote, MessageCircle } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import heroA from "@/assets/pupils-blazers.webp.asset.json";
import artsA from "@/assets/g6.jpg.asset.json";
const hero = heroA.url;
const arts = artsA.url;
import { waLink } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Brooklyn Academy Uganda — Strive and Shine" },
      { name: "description", content: "Brooklyn Academy is a hybrid elementary school on Kampala–Mityana Road blending local and international curricula. Apply online today." },
      { property: "og:title", content: "Brooklyn Academy Uganda — Strive and Shine" },
      { property: "og:description", content: "Hybrid elementary education nurturing disciplined, confident global citizens." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: hero },
      { name: "twitter:image", content: hero },
    ],
  }),
  component: Home,
});

const pillars = [
  { icon: BookOpen, title: "Holistic Quality Education", text: "Nurturing the intellectual, emotional, social, physical and spiritual growth of every learner." },
  { icon: Heart, title: "Dedicated, Loving Teachers", text: "Passionate educators who inspire and empower children to reach their full potential." },
  { icon: Globe2, title: "Global Education Approach", text: "Local curriculum combined with international modules for real-world readiness." },
];

const events = [
  { day: "03", month: "May", title: "Media Sports Gala", place: "Kitante Primary School" },
  { day: "16", month: "Oct", title: "Creativity Day", place: "At School" },
];

function Home() {
  return (
    <SiteLayout>
      <section className="relative bg-card">
        <img src={hero} alt="Brooklyn Academy pupils in blazers" className="w-full object-contain sm:h-[78vh] sm:max-h-[820px] sm:min-h-[440px] sm:object-cover sm:object-[50%_12%]" />
      </section>

      <section className="bg-primary py-12 text-primary-foreground md:py-14">
        <div className="container-x">
          <p className="eyebrow text-gold">When your dreams meet a chance</p>
          <h1 className="mt-4 font-display max-w-3xl text-5xl font-bold leading-[1.05] md:text-7xl">Strive and <em className="text-gold">Shine</em>.</h1>
          <p className="mt-6 max-w-xl text-lg text-primary-foreground/85">We don't just prepare learners for the next grade — we prepare them for the next stage of their lives.</p>
          <div className="mt-8 flex flex-col items-start gap-3 pb-2 sm:flex-row sm:items-center">
            <Link to="/admissions" className="rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground shadow-soft hover:opacity-90">Apply online</Link>
            <a href={waLink()} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 font-bold text-whatsapp-foreground hover:opacity-90"><MessageCircle className="h-4 w-4" /> WhatsApp us</a>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-4 py-16 md:grid-cols-3">
        {pillars.map((p) => (
          <div key={p.title} className="rounded-2xl bg-card p-7 shadow-soft">
            <p.icon className="h-8 w-8 text-accent-deep" />
            <h3 className="mt-4 text-xl font-bold text-primary">{p.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{p.text}</p>
          </div>
        ))}
      </section>

      <section className="container-x grid items-center gap-12 py-24 md:grid-cols-2">
        <img src={arts} alt="Brooklyn Academy pupil" loading="lazy" className="h-auto w-full rounded-3xl shadow-soft" />
        <div>
          <p className="eyebrow">Why Brooklyn</p>
          <h2 className="mt-3 text-4xl font-bold text-primary">Education that reflects the real world</h2>
          <p className="mt-5 text-muted-foreground">Intelligence isn't just about memorising facts — it's about synthesis and application. Through project-based, interdisciplinary lessons, our learners learn to think critically, solve problems and navigate the world with confidence.</p>
          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            {[["649", "Lessons & videos"], ["10", "Expert teachers"], ["310", "Classes complete"]].map(([n, l]) => (
              <div key={l} className="rounded-2xl bg-secondary p-4">
                <div className="font-heading text-3xl font-bold text-primary">{n}</div>
                <div className="mt-1 text-xs text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
          <Link to="/about" className="mt-8 inline-block font-bold text-accent-deep hover:underline">More about us →</Link>
        </div>
      </section>

      <section className="bg-primary py-20 text-primary-foreground">
        <div className="container-x grid gap-12 md:grid-cols-2">
          <div>
            <p className="eyebrow text-gold">Upcoming</p>
            <h2 className="mt-3 text-4xl font-bold">Events & activities</h2>
            <div className="mt-8 space-y-4">
              {events.map((e) => (
                <div key={e.title} className="flex items-center gap-5 rounded-2xl bg-primary-foreground/10 p-5">
                  <div className="rounded-xl bg-gold px-4 py-2 text-center text-gold-foreground">
                    <div className="font-heading text-2xl font-bold">{e.day}</div>
                    <div className="text-xs font-bold uppercase">{e.month}</div>
                  </div>
                  <div>
                    <div className="font-bold">{e.title}</div>
                    <div className="flex items-center gap-1 text-sm opacity-75"><Calendar className="h-3 w-3" /> {e.place}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow text-gold">Parents say</p>
            <h2 className="mt-3 text-4xl font-bold">Trusted by families</h2>
            {[["The confidence among the learners at Brooklyn is top notch. I wish all schools around could come close.", "Mulindwa James"], ["Brooklyn Academy has been helpful in shaping my daughter's academic journey. I am so proud of this school.", "Mugisa Flora"]].map(([q, n]) => (
              <blockquote key={n} className="mt-6 rounded-2xl bg-primary-foreground/10 p-6">
                <Quote className="h-5 w-5 text-gold" />
                <p className="mt-2 font-heading text-lg">{q}</p>
                <footer className="mt-3 text-sm opacity-75">— {n}, Parent</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-24 text-center">
        <Palette className="mx-auto h-10 w-10 text-gold" />
        <h2 className="mx-auto mt-4 max-w-2xl text-4xl font-bold text-primary">Let's build the future generation together</h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Join the Brooklyn family. Enrol your child today — applications take less than five minutes.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/admissions" className="rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground hover:opacity-90">Start application</Link>
          <Link to="/contact" className="rounded-full border-2 border-primary px-7 py-3 font-bold text-primary hover:bg-secondary">Book a visit</Link>
        </div>
      </section>
    </SiteLayout>
  );
}
