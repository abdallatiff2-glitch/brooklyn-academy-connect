import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHero } from "@/components/SiteLayout";
import g1 from "@/assets/g1.jpg.asset.json";
import g2 from "@/assets/g2.jpg.asset.json";
import g3 from "@/assets/g3.jpg.asset.json";
import g4 from "@/assets/g4.jpg.asset.json";
import g5 from "@/assets/g5.jpg.asset.json";
import g6 from "@/assets/g6.jpg.asset.json";
import p1 from "@/assets/pupils-group.jpg.asset.json";
import p2 from "@/assets/pupil-boy.jpg.asset.json";
import p3 from "@/assets/pupil-girl.jpg.asset.json";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Photo Gallery — Brooklyn Academy" },
      { name: "description", content: "Moments from classrooms, celebrations and everyday life at Brooklyn Academy Uganda." },
      { property: "og:title", content: "Brooklyn Academy Photo Gallery" },
      { property: "og:description", content: "Life at Brooklyn Academy in pictures." },
    ],
  }),
  component: Gallery,
});

const photos = [g3, g1, g2, g6, g5, g4, p1, p2, p3];

function Gallery() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Gallery" title="Life at Brooklyn" text="Our learners, our classrooms, our memories." />
      <section className="container-x columns-1 gap-4 py-16 sm:columns-2 lg:columns-3">
        {photos.map((p, i) => (
          <img key={i} src={p.url} alt="Brooklyn Academy pupils" loading="lazy" className="mb-4 w-full break-inside-avoid rounded-2xl shadow-soft" />
        ))}
      </section>
    </SiteLayout>
  );
}
