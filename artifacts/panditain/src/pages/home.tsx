import { useState, useEffect } from "react";
import { Link } from "wouter";
import { ArrowRight, Sparkles, Brain, Target, Map, Star, X } from "lucide-react";

function WelcomePopup({ onClose }: { onClose: () => void }) {
  return (
    <div className="animate-slide-up fixed bottom-6 right-6 z-[999] w-72">
      <div className="relative rounded-2xl overflow-hidden shadow-2xl" style={{ background: "linear-gradient(135deg, hsl(228 35% 12%), hsl(228 35% 10%))", border: "1px solid hsl(42 72% 58% / 0.3)" }}>
        {/* Glow top */}
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "linear-gradient(90deg, transparent, hsl(42 72% 58% / 0.8), transparent)" }} />
        {/* Rose orb */}
        <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl" style={{ background: "hsl(340 45% 68% / 0.2)" }} />

        <button onClick={onClose} className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all z-10">
          <X className="w-3 h-3" />
        </button>

        <div className="p-5 relative">
          <div className="text-3xl mb-3">🥰</div>
          <p className="text-sm font-light" style={{ color: "hsl(38 30% 80%)" }}>This is only for you,</p>
          <p className="text-xl font-serif font-bold mt-0.5" style={{ background: "linear-gradient(135deg, #D4A44C, #F0C060)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            my Panditain ✨
          </p>
          <div className="mt-4 pt-4 border-t border-white/5">
            <p className="text-xs" style={{ color: "hsl(220 15% 50%)" }}>Your personal career guidance platform, built with love 💛</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    icon: Brain,
    title: "Deep Personality Profiling",
    desc: "50 psychometric questions analyzing your leadership style, emotional intelligence, and decision-making patterns.",
    color: "hsl(42 72% 58%)",
    glow: "hsl(42 72% 58% / 0.15)",
  },
  {
    icon: Target,
    title: "AI Career Matching",
    desc: "DeepSeek AI maps your complete profile against 50+ career vectors and real market demand trends.",
    color: "hsl(340 45% 68%)",
    glow: "hsl(340 45% 68% / 0.12)",
  },
  {
    icon: Map,
    title: "Actionable Roadmap",
    desc: "A concrete 30-day, 90-day, 6-month and 1-year strategic plan tailored to your exact starting point.",
    color: "hsl(200 70% 60%)",
    glow: "hsl(200 70% 60% / 0.12)",
  },
];

const SECTIONS = [
  { label: "A", name: "Personality", count: 50, color: "#6B9FD4" },
  { label: "B", name: "Aptitude", count: 20, color: "#68C98E" },
  { label: "C", name: "Career Interest", count: 24, color: "#A78BFA" },
  { label: "D", name: "Work Style", count: 10, color: "#F0B84B" },
  { label: "E", name: "Skills", count: 18, color: "#F87171" },
];

const STATS = [
  { value: "122", label: "Questions" },
  { value: "5", label: "Sections" },
  { value: "14", label: "Report Chapters" },
  { value: "50+", label: "Careers Mapped" },
];

export default function Home() {
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowPopup(true), 900);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">

      {showPopup && <WelcomePopup onClose={() => setShowPopup(false)} />}

      {/* ─── NAV ─── */}
      <nav className="fixed top-0 left-0 right-0 z-50" style={{ background: "hsl(228 35% 7% / 0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid hsl(228 25% 16% / 0.6)" }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: "hsl(42 72% 58%)" }} />
            <span className="font-serif font-bold tracking-[0.2em] text-sm" style={{ color: "hsl(42 72% 58%)" }}>PANDITAIN</span>
          </div>
          <Link href="/admin">
            <button className="text-xs font-medium px-4 py-2 rounded-full border transition-all hover:scale-105"
              style={{ borderColor: "hsl(228 25% 22%)", color: "hsl(220 15% 55%)" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "hsl(42 72% 58% / 0.5)"; (e.currentTarget as HTMLElement).style.color = "hsl(42 72% 58%)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "hsl(228 25% 22%)"; (e.currentTarget as HTMLElement).style.color = "hsl(220 15% 55%)"; }}>
              Admin Panel
            </button>
          </Link>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-20 pb-16 text-center">
        {/* Ambient background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="orb-float-slow absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
            style={{ background: "radial-gradient(circle, hsl(42 72% 58%), transparent 70%)" }} />
          <div className="orb-float-medium absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full blur-3xl opacity-15"
            style={{ background: "radial-gradient(circle, hsl(340 45% 68%), transparent 70%)" }} />
          <div className="orb-pulse absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, hsl(42 72% 58% / 0.08), transparent 60%)" }} />
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: "linear-gradient(hsl(38 30% 94%) 1px, transparent 1px), linear-gradient(90deg, hsl(38 30% 94%) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>

        {/* Badge */}
        <div className="animate-fade-in-up relative inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full text-xs font-medium"
          style={{ background: "hsl(42 72% 58% / 0.1)", border: "1px solid hsl(42 72% 58% / 0.25)", color: "hsl(42 72% 58%)", animationDelay: "0.1s" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          AI-Powered Career Intelligence · DeepSeek v4
        </div>

        {/* Headline */}
        <h1 className="animate-fade-in-up relative font-serif font-bold leading-[1.05] mb-6 max-w-4xl"
          style={{ fontSize: "clamp(2.8rem, 8vw, 6rem)", animationDelay: "0.2s" }}>
          Discover Your{" "}
          <span className="text-shimmer italic">True Career</span>
          <br />Path With Precision
        </h1>

        <p className="animate-fade-in-up text-lg md:text-xl max-w-2xl leading-relaxed mb-10"
          style={{ color: "hsl(220 15% 60%)", animationDelay: "0.35s" }}>
          A comprehensive 122-question assessment that analyzes your personality, cognitive aptitude, interests, and skills — producing a deeply personalized AI career roadmap.
        </p>

        {/* CTA buttons */}
        <div className="animate-fade-in-up flex flex-col sm:flex-row items-center gap-4" style={{ animationDelay: "0.5s" }}>
          <Link href="/assessment">
            <button
              className="group relative flex items-center gap-2.5 px-8 py-4 rounded-2xl font-semibold text-base transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl"
              style={{
                background: "linear-gradient(135deg, #D4A44C 0%, #F0C060 50%, #C8923A 100%)",
                color: "hsl(228 35% 7%)",
                boxShadow: "0 8px 32px hsl(42 72% 58% / 0.3), 0 1px 0 rgba(255,255,255,0.3) inset"
              }}>
              Begin Your Assessment
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </Link>
          <p className="text-xs" style={{ color: "hsl(220 15% 45%)" }}>
            ~30 minutes · No account required · Free
          </p>
        </div>

        {/* Stars decoration */}
        <div className="absolute top-24 right-16 opacity-30 hidden lg:block">
          <Star className="w-3 h-3 fill-current" style={{ color: "hsl(42 72% 58%)" }} />
        </div>
        <div className="absolute bottom-32 left-20 opacity-20 hidden lg:block">
          <Star className="w-2 h-2 fill-current" style={{ color: "hsl(340 45% 68%)" }} />
        </div>
        <div className="absolute top-48 left-32 opacity-15 hidden lg:block">
          <Star className="w-4 h-4 fill-current" style={{ color: "hsl(42 72% 58%)" }} />
        </div>
      </section>

      {/* ─── STATS BAR ─── */}
      <section className="relative">
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS.map((s) => (
              <div key={s.label} className="glass rounded-2xl px-6 py-6 text-center group hover:border-primary/20 transition-all duration-300 cursor-default"
                style={{ border: "1px solid hsl(228 25% 18%)" }}>
                <div className="font-serif text-4xl font-bold mb-1 text-shimmer">{s.value}</div>
                <div className="text-xs font-medium" style={{ color: "hsl(220 15% 50%)" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section className="relative py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-mono tracking-[0.3em] mb-3" style={{ color: "hsl(42 72% 58% / 0.7)" }}>WHAT YOU GET</p>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">Three Pillars of Clarity</h2>
            <p className="max-w-md mx-auto text-base" style={{ color: "hsl(220 15% 55%)" }}>Everything you need to choose your path with complete confidence.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div key={i} className="group relative rounded-2xl p-7 transition-all duration-500 hover:-translate-y-1 cursor-default"
                style={{ background: `linear-gradient(135deg, hsl(228 35% 10%), hsl(228 35% 12%))`, border: "1px solid hsl(228 25% 16%)", boxShadow: `0 0 0 0 ${f.glow}` }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = `0 20px 40px ${f.glow}, 0 1px 0 ${f.color}20 inset`}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = `0 0 0 0 ${f.glow}`}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                  style={{ background: `${f.color}18`, border: `1px solid ${f.color}30` }}>
                  <f.icon className="w-5 h-5" style={{ color: f.color }} />
                </div>
                <h3 className="font-serif text-xl font-bold mb-3 text-foreground">{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "hsl(220 15% 55%)" }}>{f.desc}</p>
                <div className="absolute bottom-0 left-0 right-0 h-px rounded-b-2xl transition-all duration-500 opacity-0 group-hover:opacity-100"
                  style={{ background: `linear-gradient(90deg, transparent, ${f.color}60, transparent)` }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTIONS ─── */}
      <section className="py-20 px-6" style={{ background: "hsl(228 35% 6%)" }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-mono tracking-[0.3em] mb-3" style={{ color: "hsl(42 72% 58% / 0.7)" }}>THE ASSESSMENT</p>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">5 Sections. 122 Questions.</h2>
            <p className="max-w-md mx-auto text-base" style={{ color: "hsl(220 15% 55%)" }}>Each section is designed by career psychologists to reveal a different dimension of who you are.</p>
          </div>

          <div className="grid md:grid-cols-5 gap-3">
            {SECTIONS.map((s) => (
              <div key={s.label} className="group rounded-2xl p-5 text-center transition-all duration-300 hover:-translate-y-1 cursor-default"
                style={{ background: `linear-gradient(135deg, hsl(228 35% 10%), hsl(228 35% 11%))`, border: `1px solid ${s.color}20` }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${s.color}50`; (e.currentTarget as HTMLElement).style.boxShadow = `0 12px 32px ${s.color}12`; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = `${s.color}20`; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}>
                <div className="w-9 h-9 rounded-xl mx-auto mb-3 flex items-center justify-center text-sm font-bold font-mono transition-transform group-hover:scale-110"
                  style={{ background: `${s.color}18`, color: s.color, border: `1px solid ${s.color}30` }}>
                  {s.label}
                </div>
                <p className="font-serif font-semibold text-sm text-foreground mb-1">{s.name}</p>
                <p className="text-xs font-mono" style={{ color: "hsl(220 15% 45%)" }}>{s.count} Q</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-mono tracking-[0.3em] mb-3" style={{ color: "hsl(42 72% 58% / 0.7)" }}>THE PROCESS</p>
            <h2 className="font-serif text-4xl md:text-5xl font-bold">Three Steps to Clarity</h2>
          </div>

          <div className="relative">
            {/* Connecting line */}
            <div className="absolute left-6 top-8 bottom-8 w-px hidden md:block" style={{ background: "linear-gradient(180deg, transparent, hsl(42 72% 58% / 0.4), hsl(340 45% 68% / 0.3), transparent)" }} />

            <div className="space-y-8">
              {[
                { n: "01", title: "Fill in your details & complete the assessment", desc: "Answer 122 thoughtfully designed questions across 5 expert sections. Your progress auto-saves, so you can take breaks." },
                { n: "02", title: "AI analyzes your complete profile", desc: "Our AI reads patterns across all 5 dimensions — personality, aptitude, interests, work style, and skills — to understand who you truly are." },
                { n: "03", title: "Receive your personalized career report", desc: "Get top 10 career matches with compatibility scores, salary ranges, skills to develop, certifications, and your complete step-by-step roadmap." },
              ].map((step, i) => (
                <div key={i} className="group flex gap-6 items-start">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-mono text-sm font-bold transition-all duration-300"
                    style={{ background: "hsl(228 35% 12%)", border: "1px solid hsl(228 25% 20%)", color: "hsl(42 72% 58%)" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "hsl(42 72% 58% / 0.15)"; (e.currentTarget as HTMLElement).style.borderColor = "hsl(42 72% 58% / 0.5)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "hsl(228 35% 12%)"; (e.currentTarget as HTMLElement).style.borderColor = "hsl(228 25% 20%)"; }}>
                    {step.n}
                  </div>
                  <div className="pt-2.5">
                    <h3 className="font-serif text-xl font-bold mb-2 text-foreground">{step.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: "hsl(220 15% 55%)" }}>{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── CTA FOOTER ─── */}
      <section className="relative py-28 px-6 text-center overflow-hidden" style={{ background: "hsl(228 35% 6%)" }}>
        {/* Background glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[400px] rounded-full blur-3xl opacity-10"
            style={{ background: "radial-gradient(ellipse, hsl(42 72% 58%), transparent 70%)" }} />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <p className="text-xs font-mono tracking-[0.3em] mb-5" style={{ color: "hsl(42 72% 58% / 0.7)" }}>YOUR FUTURE AWAITS</p>
          <h2 className="font-serif text-4xl md:text-6xl font-bold mb-5 leading-tight">
            Ready to find your
            <br /><span className="text-shimmer italic">true direction?</span>
          </h2>
          <p className="text-base mb-10 max-w-md mx-auto" style={{ color: "hsl(220 15% 55%)" }}>
            Answer honestly. The AI only works as well as your honesty. This platform was built to give you real answers, not comfort.
          </p>
          <Link href="/assessment">
            <button
              className="group inline-flex items-center gap-3 px-10 py-4 rounded-2xl font-semibold text-base transition-all duration-300 hover:scale-[1.04] hover:shadow-2xl"
              style={{
                background: "linear-gradient(135deg, #D4A44C, #F0C060, #C8923A)",
                color: "hsl(228 35% 7%)",
                boxShadow: "0 8px 40px hsl(42 72% 58% / 0.35)"
              }}>
              Begin Assessment — It's Free
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </Link>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t py-6 text-center text-xs" style={{ borderColor: "hsl(228 25% 14%)", color: "hsl(220 15% 35%)" }}>
        Panditain Career Intelligence Platform · Private & Confidential
      </footer>
    </div>
  );
}
