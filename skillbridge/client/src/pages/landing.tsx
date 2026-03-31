import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { ArrowRight, ArrowDown, Sun, Moon } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { motion, useScroll, useTransform, useSpring, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";

// ── Animated counter ──
function useCounter(target: number, dur = 2200) {
  const [c, setC] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const fired = useRef(false);
  useEffect(() => {
    if (!target || !inView || fired.current) return;
    fired.current = true;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / dur, 1);
      setC(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, dur, inView]);
  return { count: c, ref };
}

// ── Floating particles ──
function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const resize = () => { c.width = c.offsetWidth * dpr; c.height = c.offsetHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize();
    const w = () => c.offsetWidth;
    const h = () => c.offsetHeight;
    const pts = Array.from({ length: 50 }, () => ({
      x: Math.random() * w(), y: Math.random() * h(),
      vx: (Math.random() - 0.2) * 0.25, vy: (Math.random() - 0.5) * 0.1,
      r: Math.random() * 1.8 + 0.3, a: Math.random() * 0.35 + 0.08,
      pulse: Math.random() * Math.PI * 2,
    }));
    let raf: number;
    let t = 0;
    const draw = () => {
      t += 0.01;
      ctx.clearRect(0, 0, w(), h());
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        const pulsedA = p.a * (0.6 + 0.4 * Math.sin(t * 2 + p.pulse));
        if (p.x > w() + 20) p.x = -20;
        if (p.x < -20) p.x = w() + 20;
        if (p.y > h() + 20) p.y = -20;
        if (p.y < -20) p.y = h() + 20;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 210, 160, ${pulsedA})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }} />;
}

// ── Animated text reveal — letter by letter for hero ──
function LetterReveal({ children, delay = 0, className }: { children: string; delay?: number; className?: string }) {
  return (
    <span className={className} aria-label={children}>
      {children.split("").map((ch, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 30, rotateX: -60 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: delay + i * 0.03, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
          style={{ transformOrigin: "bottom" }}
        >
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </span>
  );
}

const sectionFade = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

export default function Landing() {
  const { user } = useAuth();
  const { dark, toggle } = useTheme();
  const { data: stats } = useQuery<any>({ queryKey: ["/api/stats"] });
  const { data: tasks } = useQuery<any[]>({ queryKey: ["/api/tasks"] });
  const open = (tasks || []).filter((t: any) => t.status === "open").slice(0, 4);

  const s1 = useCounter(stats ? stats.totalStudents * 127 : 0);
  const s2 = useCounter(stats ? stats.totalCompanies * 84 : 0);
  const s3 = useCounter(stats ? stats.totalTasks * 53 : 0);
  const s4 = useCounter(stats ? Math.round(stats.totalBounty * 42 / 100) : 0);

  // Hero parallax system
  const { scrollY } = useScroll();
  const imgY = useSpring(useTransform(scrollY, [0, 900], [0, 250]), { stiffness: 40, damping: 15 });
  const imgScale = useSpring(useTransform(scrollY, [0, 700], [1, 1.12]), { stiffness: 40, damping: 15 });
  const contentOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const contentY = useTransform(scrollY, [0, 400], [0, -60]);

  // CTA parallax
  const ctaRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: ctaProg } = useScroll({ target: ctaRef, offset: ["start end", "end start"] });
  const ctaImgY = useTransform(ctaProg, [0, 1], [-60, 60]);

  // Scroll indicator
  const scrollOpacity = useTransform(scrollY, [0, 150], [1, 0]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* ── NAV ── */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 bg-background/70 backdrop-blur-xl border-b border-border/50"
      >
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/"><span className="font-serif italic text-lg text-foreground cursor-pointer">skillbridge</span></Link>
          <nav className="flex items-center gap-4">
            {user ? (
              <Link href={user.role === "student" ? "/student/dashboard" : user.role === "company" ? "/company/dashboard" : "/admin"}>
                <span className="label-micro cursor-pointer hover:text-foreground transition-colors">dashboard</span>
              </Link>
            ) : (
              <>
                <Link href="/login"><span className="label-micro cursor-pointer hover:text-foreground transition-colors">sign in</span></Link>
                <Link href="/register"><Button size="sm" className="h-8 text-xs rounded-sm px-4">Get Started</Button></Link>
              </>
            )}
            <button onClick={toggle} className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </nav>
        </div>
      </motion.header>

      {/* ── HERO — Full viewport, layered parallax ── */}
      <section className="relative h-screen min-h-[600px] max-h-[900px] overflow-hidden">
        {/* Layer 1: Background image (moves slowest) */}
        <motion.div className="absolute inset-0 will-change-transform" style={{ y: imgY, scale: imgScale }}>
          <img
            src="./art-mountains-simple.jpg"
            alt=""
            className="w-full h-[120%] object-cover object-center -mt-[10%]"
            style={{ imageRendering: "auto" }}
          />
        </motion.div>

        {/* Layer 2: Animated gradient wash — simulates shifting light */}
        <motion.div
          className="absolute inset-0"
          style={{ zIndex: 2 }}
          animate={{
            background: [
              "linear-gradient(135deg, rgba(30,20,50,0.3) 0%, rgba(180,100,60,0.15) 50%, rgba(20,30,60,0.2) 100%)",
              "linear-gradient(135deg, rgba(20,30,60,0.25) 0%, rgba(200,120,70,0.2) 50%, rgba(30,20,50,0.25) 100%)",
              "linear-gradient(135deg, rgba(30,20,50,0.3) 0%, rgba(180,100,60,0.15) 50%, rgba(20,30,60,0.2) 100%)",
            ],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        />

        {/* Layer 3: Particles */}
        <Particles />

        {/* Layer 4: Bottom gradient to background color */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" style={{ zIndex: 6 }} />

        {/* Layer 5: Grain texture */}
        <div className="absolute inset-0 grain-overlay" style={{ zIndex: 7 }} />

        {/* Layer 6: Content (moves faster — creates depth) */}
        <motion.div
          className="absolute inset-0 flex items-end px-6 pb-20 sm:pb-24"
          style={{ opacity: contentOpacity, y: contentY, zIndex: 10 }}
        >
          <div className="max-w-[1200px] mx-auto w-full">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="label-micro text-white/40 mb-4 tracking-[0.2em]"
            >
              AI Micro-Internship Marketplace
            </motion.div>
            <h1
              className="font-serif text-[clamp(2.8rem,6vw,5rem)] leading-[1.02] tracking-tight text-white max-w-[700px]"
              style={{ textShadow: "0 4px 30px rgba(0,0,0,0.35)" }}
            >
              <LetterReveal delay={0.5}>Prove what you</LetterReveal>
              <br />
              <motion.em
                initial={{ opacity: 0, x: -30, filter: "blur(8px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                transition={{ delay: 1.1, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block"
                style={{ color: "#E8B08A" }}
              >
                can&nbsp;
              </motion.em>
              <motion.span
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block"
              >do.</motion.span>
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.6, duration: 0.8 }}
              className="text-white/60 text-base sm:text-lg mt-6 mb-8 max-w-[480px] leading-relaxed"
            >
              Complete real 3-8 hour tasks. Get paid. Build a verified skills passport
              that proves your abilities to any employer.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.9, duration: 0.7 }}
              className="flex gap-3"
            >
              <Link href="/register">
                <Button className="h-11 text-sm rounded-sm px-7 gap-2 bg-white text-foreground hover:bg-white/90 shadow-lg">
                  Find Tasks <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button className="h-11 text-sm rounded-sm px-7 bg-white/20 text-white border border-white/40 hover:bg-white/30 backdrop-blur-md shadow-lg">
                  Post a Task
                </Button>
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
          style={{ opacity: scrollOpacity, zIndex: 10 }}
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="w-4 h-4 text-white/40" />
          </motion.div>
        </motion.div>
      </section>

      {/* ── STATS ── */}
      {stats && (
        <section className="py-20 px-6">
          <div className="max-w-[1200px] mx-auto grid grid-cols-2 sm:grid-cols-4 gap-12">
            {[
              { ...s1, l: "students" },
              { ...s2, l: "companies" },
              { ...s3, l: "tasks done" },
              { ...s4, l: "paid out", p: "$" },
            ].map((s, i) => (
              <motion.div key={i} ref={s.ref} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6 } } }}>
                <div className="num-display text-4xl sm:text-5xl font-medium text-foreground tracking-tight">{s.p || ""}{s.count.toLocaleString()}</div>
                <div className="label-micro mt-2 tracking-[0.15em]">{s.l}</div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ── HOW IT WORKS ── */}
      <section className="py-20 px-6 border-t border-border">
        <div className="max-w-[1200px] mx-auto">
          <motion.h2 initial="hidden" whileInView="show" viewport={{ once: true }} variants={sectionFade}
            className="font-serif text-3xl tracking-tight mb-12">How it works</motion.h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { n: "01", t: "Browse & apply", d: "Tasks ranked by AI match score. Your skills, courses, and work history determine fit. One click to apply.", img: "./art-desk-cathedral.jpg" },
              { n: "02", t: "Complete work", d: "Deliver real work within the deadline. Submit via URL and notes. Real deliverables, real impact.", img: "./art-ocean.jpg" },
              { n: "03", t: "Get verified", d: "Companies rate and review. Skills appear on your verified passport forever. Stand out from every resume.", img: "./art-library-desk.jpg" },
            ].map((s, i) => (
              <motion.div key={i} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }}
                variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { delay: i * 0.15, duration: 0.7 } } }}
                className="group rounded-md overflow-hidden bg-card border border-card-border hover:shadow-lg transition-shadow duration-500">
                <div className="relative h-48 overflow-hidden">
                  <motion.img src={s.img} alt=""
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  <div className="absolute inset-0 grain-overlay" />
                  <div className="absolute bottom-4 left-5 right-5">
                    <span className="num-display text-[11px] text-white/40">{s.n}</span>
                    <h3 className="font-serif text-lg text-white">{s.t}</h3>
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-[13px] text-muted-foreground leading-relaxed">{s.d}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── OPEN TASKS ── */}
      {open.length > 0 && (
        <section className="py-20 px-6 border-t border-border">
          <div className="max-w-[1200px] mx-auto">
            <div className="flex items-end justify-between mb-10">
              <motion.h2 initial="hidden" whileInView="show" viewport={{ once: true }} variants={sectionFade}
                className="font-serif text-3xl tracking-tight">Open tasks</motion.h2>
              <Link href="/login"><span className="label-micro cursor-pointer hover:text-foreground transition-colors">View all</span></Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              {open.map((t: any, i: number) => (
                <motion.div key={t.id} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-30px" }}
                  variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6 } } }}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  className="p-6 rounded-md bg-card border border-card-border group cursor-pointer hover:shadow-lg transition-all duration-300">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-serif text-base text-foreground leading-snug group-hover:text-primary transition-colors">{t.title}</h3>
                    <span className="num-display text-base font-medium text-foreground shrink-0">${(t.bounty / 100).toFixed(0)}</span>
                  </div>
                  <p className="text-[13px] text-muted-foreground leading-relaxed mb-4 line-clamp-2">{t.description}</p>
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    <span className="num-display">{t.estimatedHours}h</span>
                    <span>{t.companyName}</span>
                    <span className="label-micro text-[9px]">{t.category}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA — Cinematic parallax ── */}
      <section ref={ctaRef} className="relative overflow-hidden">
        <div className="relative h-[480px]">
          <motion.div className="absolute inset-0 w-full h-[140%] -top-[20%] will-change-transform" style={{ y: ctaImgY }}>
            <img src="./art-hero.jpg" alt="" className="w-full h-full object-cover" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/30" style={{ zIndex: 2 }} />
          <div className="absolute inset-0 grain-overlay" style={{ zIndex: 3 }} />
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={sectionFade}
            className="absolute inset-0 flex items-center px-6" style={{ zIndex: 4 }}>
            <div className="max-w-[1200px] mx-auto w-full">
              <div className="label-micro text-white/30 mb-4 tracking-[0.2em]">Your next chapter</div>
              <h2 className="font-serif text-3xl sm:text-5xl tracking-tight text-white mb-5 max-w-[540px] leading-[1.05]"
                style={{ textShadow: "0 4px 24px rgba(0,0,0,0.3)" }}>
                The journey starts<br />with <em style={{ color: "#E8B08A" }}>one task.</em>
              </h2>
              <p className="text-white/50 text-[15px] mb-8 max-w-[380px] leading-relaxed">
                Build a portfolio of verified work. Stand out from every other resume on the pile.
              </p>
              <div className="flex gap-3">
                <Link href="/register"><Button className="h-11 text-sm rounded-sm px-7 bg-white text-foreground hover:bg-white/90 shadow-lg">Create Account</Button></Link>
                <Link href="/login"><Button variant="outline" className="h-11 text-sm rounded-sm px-7 border-white/25 text-white hover:bg-white/10 backdrop-blur-sm">Try Demo</Button></Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <span className="font-serif italic text-sm text-muted-foreground">skillbridge</span>
          <span className="label-micro">mvp demo</span>
        </div>
      </footer>
    </div>
  );
}
