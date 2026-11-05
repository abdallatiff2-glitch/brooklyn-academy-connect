import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X, Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import logo from "@/assets/logo.jpg.asset.json";
import { SCHOOL, waLink } from "@/lib/site";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/academics", label: "Academics" },
  { to: "/gallery", label: "Gallery" },
  { to: "/admissions", label: "Admissions" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col">
      <div className="hidden bg-primary py-2 text-xs text-primary-foreground sm:block">
        <div className="container-x flex justify-between">
          <span className="flex items-center gap-2"><Phone className="h-3 w-3" /> {SCHOOL.phone} · Office {SCHOOL.office}</span>
          <span>Mon–Fri 7:00 AM – 5:30 PM</span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src={logo.url} alt="Brooklyn Academy crest" className="h-11 w-11 rounded-full object-contain" />
            <div className="leading-tight">
              <div className="font-display text-lg font-bold text-primary">Brooklyn Academy</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-accent-deep">Elementary School</div>
            </div>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} activeOptions={{ exact: true }} className="text-sm font-semibold text-muted-foreground hover:text-primary" activeProps={{ className: "text-primary" }}>
                {n.label}
              </Link>
            ))}
            <Link to="/login" className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:opacity-90">Sign in</Link>
          </nav>
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav className="container-x flex flex-col gap-1 pb-4 md:hidden">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 font-semibold hover:bg-muted">{n.label}</Link>
            ))}
            <Link to="/login" onClick={() => setOpen(false)} className="mt-2 rounded-full bg-primary px-4 py-2 text-center font-bold text-primary-foreground">Sign in</Link>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-primary text-primary-foreground">
        <div className="container-x grid gap-10 py-14 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <img src={logo.url} alt="" className="h-12 w-12 rounded-full bg-card object-contain" />
              <span className="font-display text-xl font-bold">Brooklyn Academy</span>
            </div>
            <p className="mt-4 text-sm opacity-80">A hybrid elementary school blending the local curriculum with international teaching modules — nurturing disciplined, academically sound global citizens.</p>
            <p className="mt-3 font-display italic text-gold">“{SCHOOL.motto}”</p>
          </div>
          <div>
            <h4 className="font-display text-lg">Explore</h4>
            <ul className="mt-4 space-y-2 text-sm opacity-90">
              {NAV.map((n) => <li key={n.to}><Link to={n.to} className="hover:text-gold">{n.label}</Link></li>)}
              <li><Link to="/portal" className="hover:text-gold">Student Portal</Link></li>
              <li><Link to="/login" className="hover:text-gold">Staff &amp; Admin Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-lg">Visit us</h4>
            <ul className="mt-4 space-y-3 text-sm opacity-90">
              <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" /> {SCHOOL.address}</li>
              <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" /> {SCHOOL.phone}</li>
              <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0" /> {SCHOOL.email}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-primary-foreground/15 py-5 text-center text-xs opacity-70">© {new Date().getFullYear()} Brooklyn Academy Uganda. All rights reserved.</div>
      </footer>

      <a href={waLink()} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-whatsapp px-4 py-3 font-bold text-whatsapp-foreground shadow-soft transition hover:scale-105">
        <MessageCircle className="h-5 w-5" /> <span className="hidden sm:inline">Chat with us</span>
      </a>
    </div>
  );
}

export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <section className="bg-secondary py-16 md:py-20">
      <div className="container-x">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold text-primary md:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{text}</p>}
      </div>
    </section>
  );
}
