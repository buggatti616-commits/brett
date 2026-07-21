import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import Marquee from "react-fast-marquee";
import axios from "axios";
import { ArrowUpRight, MapPin, ArrowDown, Phone, Mail, Send, Loader2, Quote } from "lucide-react";
import { scrollToId } from "./SmoothScroll";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const EASE = [0.76, 0, 0.24, 1];

/* ---------------- Kinetic masked text ---------------- */
export function KineticText({ lines, className = "", delay = 0 }) {
  return (
    <span className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden">
          <motion.span
            className="block"
            initial={{ y: "115%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 1.05, ease: EASE, delay: delay + i * 0.11 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

function Reveal({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 42 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------- Nav ---------------- */
const NAV = [
  ["Vision", "vision"],
  ["Scale", "scale"],
  ["Communities", "communities"],
  ["Voices", "voices"],
  ["Contact", "contact"],
];

export function Nav() {
  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, ease: EASE, delay: 0.2 }}
      className="fixed top-0 left-0 z-50 w-full mix-blend-difference"
      data-testid="main-nav"
    >
      <div className="flex items-center justify-between px-6 py-6 md:px-12">
        <button
          onClick={() => scrollToId("hero")}
          data-testid="nav-logo"
          className="font-display text-2xl font-black tracking-tighter text-white"
        >
          RHP<span className="text-glow">°</span>
        </button>
        <nav className="hidden items-center gap-9 md:flex">
          {NAV.map(([label, id]) => (
            <button
              key={id}
              onClick={() => scrollToId(id)}
              data-testid={`nav-${id}`}
              className="group relative text-sm uppercase tracking-widest text-white/80 transition-colors hover:text-white"
            >
              {label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-white transition-all duration-500 group-hover:w-full" />
            </button>
          ))}
        </nav>
        <div className="hidden text-xs uppercase tracking-widest text-white/60 md:block">
          Farmington Hills, MI
        </div>
      </div>
    </motion.header>
  );
}

/* ---------------- Hero ---------------- */
export function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section id="hero" ref={ref} className="relative h-[100svh] w-full overflow-hidden">
      <motion.div
        style={{ y, opacity }}
        className="relative z-10 flex h-full flex-col justify-end px-6 pb-16 md:px-12 md:pb-24"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="mb-6 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-white/60"
          data-testid="hero-eyebrow"
        >
          <span className="h-px w-10 bg-white/40" />
          Privately owned · Est. approach to community
        </motion.div>

        <h1 className="font-display text-[13vw] font-black uppercase leading-[0.86] tracking-tighter text-white md:text-[9.5vw]">
          <KineticText lines={["America's largest"]} delay={0.35} />
          <KineticText
            lines={["private owner of"]}
            delay={0.5}
            className="text-glow"
          />
          <KineticText lines={["home communities"]} delay={0.65} />
        </h1>

        <div className="mt-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <Reveal delay={0.9} className="max-w-md text-base leading-relaxed text-white/60">
            RHP designs, acquires and stewards manufactured home communities across the
            country — building places people are proud to call home.
          </Reveal>
          <Reveal delay={1}>
            <button
              onClick={() => scrollToId("vision")}
              data-testid="hero-scroll-cta"
              className="flex items-center gap-3 text-sm uppercase tracking-widest text-white/70 transition-colors hover:text-white"
            >
              <span className="grid h-11 w-11 place-items-center rounded-full border border-white/25">
                <ArrowDown className="h-4 w-4" />
              </span>
              Explore
            </button>
          </Reveal>
        </div>
      </motion.div>
    </section>
  );
}

/* ---------------- Manifesto / Chapters ---------------- */
const CHAPTERS = [
  {
    n: "01",
    title: "Ownership with intention",
    body: "We don't flip communities — we hold them. Long-term ownership lets us invest patiently in infrastructure, safety and the everyday details residents actually feel.",
  },
  {
    n: "02",
    title: "Engineered to endure",
    body: "From roads and utilities to landscaping and amenities, every community is maintained to a standard that compounds in value over decades, not quarters.",
  },
  {
    n: "03",
    title: "Scale that serves people",
    body: "Being the largest private owner means resources, discipline and buying power — all directed toward attainable, dignified homeownership.",
  },
];

export function Manifesto() {
  return (
    <section id="vision" className="relative px-6 py-28 md:px-12 md:py-40">
      <Reveal className="mb-16 flex items-end justify-between border-b border-border pb-8">
        <h2 className="font-display text-4xl font-black uppercase tracking-tighter text-white md:text-6xl">
          The&nbsp;approach
        </h2>
        <span className="text-xs uppercase tracking-[0.3em] text-glow">/ Our principles</span>
      </Reveal>

      <div className="divide-y divide-border">
        {CHAPTERS.map((c, i) => (
          <Reveal key={c.n} delay={i * 0.08}>
            <div
              data-testid={`chapter-${c.n}`}
              className="group grid grid-cols-1 gap-6 py-12 transition-colors md:grid-cols-12 md:gap-10"
            >
              <div className="col-span-2 font-display text-3xl font-black text-white/25 transition-colors group-hover:text-white md:text-5xl">
                {c.n}
              </div>
              <h3 className="col-span-4 font-display text-2xl font-bold uppercase tracking-tight text-white md:text-3xl">
                {c.title}
              </h3>
              <p className="col-span-6 max-w-xl text-base leading-relaxed text-white/55">
                {c.body}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Stats / Scale ---------------- */
const STATS = [
  { v: "375", l: "Communities nationwide", span: "md:col-span-3" },
  { v: "80,582", l: "Home sites", span: "md:col-span-3", hl: true },
  { v: "31", l: "States", span: "md:col-span-2" },
  { v: "Since 1988", l: "Privately owned & operated", span: "md:col-span-4", hl: true },
];

export function Stats() {
  return (
    <section id="scale" className="relative px-6 py-28 md:px-12 md:py-40">
      <Reveal className="mb-16 max-w-3xl">
        <span className="mb-5 block text-xs uppercase tracking-[0.3em] text-glow">
          / By the numbers
        </span>
        <p className="font-display text-3xl font-bold leading-tight tracking-tight text-white md:text-5xl">
          A portfolio built quietly, deliberately, and at a scale few can match.
        </p>
      </Reveal>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-8">
        {STATS.map((s, i) => (
          <Reveal
            key={s.l}
            delay={i * 0.08}
            className={`col-span-1 md:col-span-4 ${s.span} bg-card`}
          >
            <div
              data-testid={`stat-${i}`}
              className="flex h-full flex-col justify-between p-8 md:p-10"
            >
              <div className={`font-display text-5xl font-black tracking-tighter md:text-7xl ${s.hl ? "text-glow" : "text-white"}`}>
                {s.v}
              </div>
              <div className="mt-8 text-xs uppercase tracking-[0.25em] text-white/45">
                {s.l}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Marquee band ---------------- */
export function MarqueeBand() {
  return (
    <section className="relative border-y border-border bg-background/60 py-10 backdrop-blur-sm">
      <Marquee speed={70} gradient={false} autoFill>
        {["Built to last", "Community first", "Attainable homeownership", "Nationwide"].map(
          (t, i) => (
            <span
              key={i}
              className="mx-8 font-display text-6xl font-black uppercase tracking-tighter text-outline md:text-8xl"
            >
              {t} <span className="text-white/30">✳</span>
            </span>
          )
        )}
      </Marquee>
    </section>
  );
}

/* ---------------- Communities showcase ---------------- */
const COMMUNITIES = [
  {
    name: "Northgate Estates",
    tag: "Michigan",
    url: "https://images.unsplash.com/photo-1776971059480-12e00c6aee26?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwzfHxtb2Rlcm4lMjBtYW51ZmFjdHVyZWQlMjBob21lJTIwY29tbXVuaXR5JTIwYWVyaWFsfGVufDB8fHx8MTc4NDYzMzEwNnww&ixlib=rb-4.1.0&q=85",
  },
  {
    name: "Cedar Ridge",
    tag: "Aerial",
    url: "https://images.pexels.com/photos/8461880/pexels-photo-8461880.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    name: "The Grove",
    tag: "Nationwide",
    url: "https://images.unsplash.com/photo-1597517846606-60e177183542?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHw0fHxtb2Rlcm4lMjBtYW51ZmFjdHVyZWQlMjBob21lJTIwY29tbXVuaXR5JTIwYWVyaWFsfGVufDB8fHx8MTc4NDYzMzEwNnww&ixlib=rb-4.1.0&q=85",
  },
  {
    name: "Summit Crossing",
    tag: "Community",
    url: "https://images.unsplash.com/photo-1591468309273-776263e4aeb0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBtYW51ZmFjdHVyZWQlMjBob21lJTIwY29tbXVuaXR5JTIwYWVyaWFsfGVufDB8fHx8MTc4NDYzMzEwNnww&ixlib=rb-4.1.0&q=85",
  },
];

export function Communities() {
  return (
    <section id="communities" className="relative px-6 py-28 md:px-12 md:py-40">
      <Reveal className="mb-16 flex items-end justify-between border-b border-border pb-8">
        <h2 className="font-display text-4xl font-black uppercase tracking-tighter text-white md:text-6xl">
          Communities
        </h2>
        <span className="text-xs uppercase tracking-[0.3em] text-glow">/ Selected places</span>
      </Reveal>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {COMMUNITIES.map((c, i) => (
          <Reveal key={c.name} delay={(i % 2) * 0.1}>
            <div
              data-cursor
              data-testid={`community-${i}`}
              className={`group relative overflow-hidden rounded-xl border border-border ${
                i % 3 === 0 ? "aspect-[16/11]" : "aspect-[16/10]"
              }`}
            >
              <img
                src={c.url}
                alt={c.name}
                className="h-full w-full object-cover grayscale brightness-[0.55] transition-all duration-700 ease-out group-hover:scale-105 group-hover:grayscale-0 group-hover:brightness-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 flex w-full items-end justify-between p-6 md:p-8">
                <div>
                  <div className="text-xs uppercase tracking-[0.3em] text-glow">{c.tag}</div>
                  <div className="mt-2 font-display text-2xl font-bold uppercase tracking-tight text-white md:text-3xl">
                    {c.name}
                  </div>
                </div>
                <span className="grid h-12 w-12 translate-y-2 place-items-center rounded-full border border-white/30 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <ArrowUpRight className="h-5 w-5 text-white" />
                </span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Testimonials ---------------- */
const TESTIMONIALS = [
  {
    quote:
      "Working with RHP Properties has been a pleasure. Their knowledgeable staff and managers proves why they are the leaders in manufactured home communities. Thanks RHP!",
    name: "Wendell",
    role: "RHP Resident · Farmington, MI",
  },
  {
    quote:
      "RHP Properties' customer service is exceptional. Buying a new home can be stressful, but the RHP team helped me through the process. I highly recommend RHP to anyone looking for a new home.",
    name: "Victoria",
    role: "RHP Resident · Lewisville, TX",
  },
  {
    quote:
      "Being part of the RHP family is rewarding in so many ways. The care and compassion RHP has for our communities and staff are what sets us apart.",
    name: "Shelley Bacon",
    role: "Regional Manager",
  },
  {
    quote:
      "I started as an office assistant and have worked my way up to Regional Vice President. I love the people that I work with, and I can't imagine working anywhere else.",
    name: "Michele Gicopoulos",
    role: "Regional Vice President",
  },
];

export function Testimonials() {
  return (
    <section id="voices" className="relative px-6 py-28 md:px-12 md:py-40">
      <Reveal className="mb-16 flex items-end justify-between border-b border-border pb-8">
        <h2 className="font-display text-4xl font-black uppercase tracking-tighter text-white md:text-6xl">
          Voices
        </h2>
        <span className="text-xs uppercase tracking-[0.3em] text-glow">/ Residents & team</span>
      </Reveal>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {TESTIMONIALS.map((t, i) => (
          <Reveal key={t.name} delay={(i % 2) * 0.1}>
            <div
              data-testid={`testimonial-${i}`}
              className="flex h-full flex-col justify-between rounded-xl border border-border bg-card/60 p-8 backdrop-blur-sm transition-colors hover:border-white/25 md:p-10"
            >
              <Quote className="h-8 w-8 text-glow" />
              <p className="mt-6 text-lg leading-relaxed text-white/80 md:text-xl">
                "{t.quote}"
              </p>
              <div className="mt-8 border-t border-border pt-6">
                <div className="font-display text-lg font-bold uppercase tracking-tight text-white">
                  {t.name}
                </div>
                <div className="mt-1 text-xs uppercase tracking-[0.25em] text-white/45">
                  {t.role}
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Contact form ---------------- */
function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill in your name, email and message.");
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API}/leads`, form);
      toast.success("Thanks! We'll be in touch shortly.");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-card/60 px-4 py-3.5 text-white placeholder-white/35 outline-none transition-colors focus:border-glow";

  return (
    <form onSubmit={submit} data-testid="contact-form" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <input
        data-testid="lead-name"
        className={inputClass}
        placeholder="Full name"
        value={form.name}
        onChange={update("name")}
      />
      <input
        data-testid="lead-email"
        className={inputClass}
        placeholder="Email address"
        type="email"
        value={form.email}
        onChange={update("email")}
      />
      <input
        data-testid="lead-phone"
        className={`${inputClass} sm:col-span-2`}
        placeholder="Phone (optional)"
        value={form.phone}
        onChange={update("phone")}
      />
      <textarea
        data-testid="lead-message"
        className={`${inputClass} sm:col-span-2 min-h-[120px] resize-none`}
        placeholder="How can we help?"
        value={form.message}
        onChange={update("message")}
      />
      <button
        type="submit"
        data-testid="lead-submit"
        disabled={loading}
        className="group flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3.5 font-display text-sm font-bold uppercase tracking-widest text-background transition-all hover:bg-glow hover:text-white disabled:opacity-60 sm:col-span-2"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {loading ? "Sending" : "Send message"}
      </button>
    </form>
  );
}


export function Contact() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  return (
    <section
      id="contact"
      ref={ref}
      className="relative overflow-hidden border-t border-border px-6 pb-16 pt-28 md:px-12 md:pt-40"
    >
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" />
      <div className="relative z-10">
        <Reveal>
          <div className="mb-4 text-xs uppercase tracking-[0.3em] text-glow">/ Get in touch</div>
        </Reveal>
        <h2 className="font-display text-[13vw] font-black uppercase leading-[0.86] tracking-tighter text-white md:text-[11vw]">
          <KineticTextInView lines={["Let's build"]} inView={inView} />
          <KineticTextInView lines={["the future"]} className="text-outline-glow" inView={inView} delay={0.1} />
        </h2>

        <div className="mt-16 grid grid-cols-1 gap-14 border-t border-border pt-12 lg:grid-cols-2">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2">
            <Reveal>
              <div className="text-xs uppercase tracking-[0.3em] text-glow">Corporate</div>
              <a
                href="mailto:info@rhp.com"
                data-testid="contact-email"
                className="mt-3 flex items-center gap-2 font-display text-lg font-bold text-white transition-colors hover:text-glow md:text-xl"
              >
                <Mail className="h-4 w-4 shrink-0" /> info@rhp.com
              </a>
              <a
                href="mailto:Privacy@rhp.com"
                data-testid="contact-privacy-email"
                className="mt-2 flex items-center gap-2 text-base text-white/70 transition-colors hover:text-glow"
              >
                <Mail className="h-4 w-4 shrink-0" /> Privacy@rhp.com
              </a>
              <a
                href="tel:+12486260737"
                data-testid="contact-phone"
                className="mt-2 flex items-center gap-2 text-base text-white/70 transition-colors hover:text-glow"
              >
                <Phone className="h-4 w-4 shrink-0" /> (248) 626-0737
              </a>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="text-xs uppercase tracking-[0.3em] text-glow">Headquarters</div>
              <div className="mt-3 flex items-start gap-2 text-white/75">
                <MapPin className="mt-1 h-4 w-4 shrink-0" />
                <span className="text-base leading-snug">
                  31200 Northwestern Hwy
                  <br />
                  Farmington Hills, MI 48334
                </span>
              </div>
              <div className="mt-6 text-xs uppercase tracking-[0.3em] text-glow">Follow</div>
              <div className="mt-3 flex flex-col gap-1">
                <a
                  href="https://www.linkedin.com/company/rhp-properties"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="social-linkedin"
                  className="text-base text-white/70 transition-colors hover:text-white"
                >
                  LinkedIn — RHP Properties
                </a>
                <a
                  href="https://www.youtube.com/@RHPProperties"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="social-youtube"
                  className="text-base text-white/70 transition-colors hover:text-white"
                >
                  YouTube — RHP Properties
                </a>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <ContactForm />
          </Reveal>
        </div>

        <div className="mt-20 flex flex-col items-start justify-between gap-4 text-xs uppercase tracking-widest text-white/35 md:flex-row md:items-center">
          <span>© {new Date().getFullYear()} RHP Properties. All rights reserved.</span>
          <span>Live Life. Live it Here.® · Since 1988</span>
        </div>
      </div>
    </section>
  );
}

function KineticTextInView({ lines, className = "", inView, delay = 0 }) {
  return (
    <span className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden">
          <motion.span
            className="block"
            initial={{ y: "115%" }}
            animate={inView ? { y: "0%" } : { y: "115%" }}
            transition={{ duration: 1.05, ease: EASE, delay: delay + i * 0.1 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
