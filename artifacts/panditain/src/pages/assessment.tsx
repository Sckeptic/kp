import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useCreateAssessment, useAnalyzeAssessment } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import {
  personalityQuestions,
  aptitudeQuestions,
  careerInterestQuestions,
  workStyleQuestions,
  skillQuestions,
  SECTIONS,
} from "@/lib/questions";

const STORAGE_KEY = "panditain_assessment_draft";

interface UserInfo {
  fullName: string; age: string; gender: string; education: string;
  stream: string; occupation: string; city: string; state: string; phone: string; email: string;
}
interface Answers {
  personality: Record<string, number>; aptitude: Record<string, number>;
  careerInterest: Record<string, number>; workStyle: Record<string, number>; skills: Record<string, number>;
}

const defaultUserInfo: UserInfo = { fullName: "", age: "", gender: "", education: "", stream: "", occupation: "", city: "", state: "", phone: "", email: "" };
const defaultAnswers: Answers = { personality: {}, aptitude: {}, careerInterest: {}, workStyle: {}, skills: {} };
const sectionKeys = ["personality", "aptitude", "careerInterest", "workStyle", "skills"] as const;

const SECTION_COLORS = ["#6B9FD4", "#68C98E", "#A78BFA", "#F0B84B", "#F87171"];

// ─── LIKERT ───
function LikertQuestion({ text, options, value, onChange, index }: {
  text: string; options: string[]; value?: number; onChange: (v: number) => void; index: number;
}) {
  return (
    <div className="py-5 border-b last:border-0" style={{ borderColor: "hsl(228 25% 15%)" }}>
      <p className="text-xs font-mono mb-2" style={{ color: "hsl(220 15% 40%)" }}>Q{index + 1}</p>
      <p className="text-sm font-medium mb-4 leading-relaxed" style={{ color: "hsl(38 30% 88%)" }}>{text}</p>
      <div className="grid grid-cols-5 gap-2">
        {options.map((opt, i) => {
          const val = i + 1;
          const selected = value === val;
          return (
            <button key={i} onClick={() => onChange(val)}
              className="relative flex flex-col items-center gap-1.5 py-3 px-1.5 rounded-xl border text-center transition-all duration-200 cursor-pointer select-none group"
              style={{
                background: selected ? "hsl(42 72% 58% / 0.12)" : "hsl(228 35% 9%)",
                borderColor: selected ? "hsl(42 72% 58% / 0.6)" : "hsl(228 25% 18%)",
                boxShadow: selected ? "0 0 16px hsl(42 72% 58% / 0.2)" : "none",
              }}>
              {selected && <div className="absolute top-0 left-0 right-0 h-px rounded-t-xl" style={{ background: "linear-gradient(90deg, transparent, hsl(42 72% 58% / 0.8), transparent)" }} />}
              <span className="text-base font-bold font-serif" style={{ color: selected ? "hsl(42 72% 58%)" : "hsl(220 15% 40%)" }}>{val}</span>
              <span className="text-[9px] leading-tight font-medium" style={{ color: selected ? "hsl(42 72% 70%)" : "hsl(220 15% 40%)" }}>{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── MCQ ───
function MCQQuestion({ text, options, value, onChange, index }: {
  text: string; options: string[]; value?: number; onChange: (v: number) => void; index: number;
}) {
  const labels = ["A", "B", "C", "D"];
  return (
    <div className="py-5 border-b last:border-0" style={{ borderColor: "hsl(228 25% 15%)" }}>
      <p className="text-xs font-mono mb-2" style={{ color: "hsl(220 15% 40%)" }}>Q{index + 1}</p>
      <p className="text-sm font-medium mb-4 leading-relaxed" style={{ color: "hsl(38 30% 88%)" }}>{text}</p>
      <div className="grid sm:grid-cols-2 gap-2.5">
        {options.map((opt, i) => {
          const selected = value === i;
          return (
            <button key={i} onClick={() => onChange(i)}
              className="relative flex items-center gap-3 px-4 py-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer select-none"
              style={{
                background: selected ? "hsl(42 72% 58% / 0.1)" : "hsl(228 35% 9%)",
                borderColor: selected ? "hsl(42 72% 58% / 0.6)" : "hsl(228 25% 18%)",
                boxShadow: selected ? "0 0 16px hsl(42 72% 58% / 0.15)" : "none",
              }}>
              {selected && <div className="absolute top-0 left-0 bottom-0 w-px rounded-l-xl" style={{ background: "hsl(42 72% 58%)" }} />}
              <span className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold font-mono transition-all"
                style={{
                  background: selected ? "hsl(42 72% 58%)" : "hsl(228 25% 16%)",
                  color: selected ? "hsl(228 35% 7%)" : "hsl(220 15% 50%)",
                  border: selected ? "none" : "1px solid hsl(228 25% 22%)",
                }}>
                {labels[i]}
              </span>
              <span className="text-xs leading-snug" style={{ color: selected ? "hsl(38 30% 90%)" : "hsl(220 15% 55%)" }}>{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Assessment() {
  const [step, setStep] = useState(0);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const topRef = useRef<HTMLDivElement>(null);

  const createAssessment = useCreateAssessment();
  const analyzeAssessment = useAnalyzeAssessment();

  const [userInfo, setUserInfo] = useState<UserInfo>(defaultUserInfo);
  const [answers, setAnswers] = useState<Answers>(defaultAnswers);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const p = JSON.parse(saved);
        if (p.userInfo) setUserInfo(p.userInfo);
        if (p.answers) setAnswers(p.answers);
        if (p.step !== undefined) setStep(p.step);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ userInfo, answers, step })); } catch {}
  }, [userInfo, answers, step]);

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth" });
  const goNext = () => { setStep(s => s + 1); scrollTop(); };
  const goPrev = () => { setStep(s => s - 1); scrollTop(); };

  const setAnswer = (section: keyof Answers, key: string, val: number) =>
    setAnswers(prev => ({ ...prev, [section]: { ...prev[section], [key]: val } }));

  const handleSubmit = async () => {
    try {
      const result = await createAssessment.mutateAsync({
        data: {
          userInfo: { ...userInfo, age: parseInt(userInfo.age) || 0, email: userInfo.email || null },
          answers,
        },
      });
      localStorage.removeItem(STORAGE_KEY);
      analyzeAssessment.mutate({ id: result.id });
      setLocation(`/results/${result.id}`);
    } catch {
      toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" });
    }
  };

  const totalSteps = 7; // 0–6
  const pct = Math.round((step / (totalSteps - 1)) * 100);
  const STEP_LABELS = ["Info", "Personality", "Aptitude", "Interest", "Work Style", "Skills", "Review"];

  const fieldStyle = {
    background: "hsl(228 35% 9%)",
    borderColor: "hsl(228 25% 18%)",
    color: "hsl(38 30% 94%)",
  };

  // ─── USER INFO STEP ───
  const renderUserInfo = () => (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl font-bold mb-2" style={{ color: "hsl(38 30% 94%)" }}>Basic Information</h2>
        <p className="text-sm" style={{ color: "hsl(220 15% 50%)" }}>Fill in your details — this personalizes every section of your report.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {[
          { label: "Full Name", key: "fullName", placeholder: "e.g. Priya Sharma", required: true },
          { label: "Age", key: "age", placeholder: "e.g. 22", type: "number", required: true },
        ].map(f => (
          <div key={f.key} className="space-y-1.5">
            <Label className="text-xs font-medium" style={{ color: "hsl(220 15% 60%)" }}>
              {f.label} {f.required && <span style={{ color: "hsl(42 72% 58%)" }}>*</span>}
            </Label>
            <Input
              type={f.type || "text"} placeholder={f.placeholder}
              value={(userInfo as any)[f.key]}
              onChange={e => setUserInfo(p => ({ ...p, [f.key]: e.target.value }))}
              className="h-11 rounded-xl"
              style={fieldStyle}
            />
          </div>
        ))}

        <div className="space-y-1.5">
          <Label className="text-xs font-medium" style={{ color: "hsl(220 15% 60%)" }}>Gender <span style={{ color: "hsl(42 72% 58%)" }}>*</span></Label>
          <Select value={userInfo.gender} onValueChange={v => setUserInfo(p => ({ ...p, gender: v }))}>
            <SelectTrigger className="h-11 rounded-xl" style={fieldStyle}><SelectValue placeholder="Select gender" /></SelectTrigger>
            <SelectContent>
              {["Male", "Female", "Other", "Prefer not to say"].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium" style={{ color: "hsl(220 15% 60%)" }}>Highest Education <span style={{ color: "hsl(42 72% 58%)" }}>*</span></Label>
          <Select value={userInfo.education} onValueChange={v => setUserInfo(p => ({ ...p, education: v }))}>
            <SelectTrigger className="h-11 rounded-xl" style={fieldStyle}><SelectValue placeholder="Select education" /></SelectTrigger>
            <SelectContent>
              {["High School (10th)", "Intermediate (12th)", "Diploma", "Bachelor's", "Master's", "PhD", "Other"].map(o => (
                <SelectItem key={o} value={o}>{o}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {[
          { label: "Stream / Subject", key: "stream", placeholder: "e.g. Commerce, Engineering, Arts", required: true },
          { label: "Current Occupation", key: "occupation", placeholder: "e.g. Student, Engineer", required: true },
          { label: "City", key: "city", placeholder: "e.g. Mumbai", required: true },
          { label: "State", key: "state", placeholder: "e.g. Maharashtra", required: true },
          { label: "Phone Number", key: "phone", placeholder: "e.g. 9876543210", required: true, type: "tel" },
          { label: "Email", key: "email", placeholder: "e.g. priya@email.com", required: false, type: "email" },
        ].map(f => (
          <div key={f.key} className="space-y-1.5">
            <Label className="text-xs font-medium" style={{ color: "hsl(220 15% 60%)" }}>
              {f.label} {f.required ? <span style={{ color: "hsl(42 72% 58%)" }}>*</span> : <span style={{ color: "hsl(220 15% 40%)" }}>(optional)</span>}
            </Label>
            <Input
              type={f.type || "text"} placeholder={f.placeholder}
              value={(userInfo as any)[f.key]}
              onChange={e => setUserInfo(p => ({ ...p, [f.key]: e.target.value }))}
              className="h-11 rounded-xl"
              style={fieldStyle}
            />
          </div>
        ))}
      </div>
    </div>
  );

  // ─── SECTION STEP ───
  const renderSection = (idx: number) => {
    const section = SECTIONS[idx];
    const sectionKey = sectionKeys[idx];
    const ans = answers[sectionKey];
    const answeredCount = Object.keys(ans).length;
    const total = section.questions.length;
    const color = SECTION_COLORS[idx];

    return (
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b" style={{ borderColor: "hsl(228 25% 14%)" }}>
          <div>
            <span className="inline-block text-xs font-mono px-2.5 py-1 rounded-full mb-2" style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}>
              {section.label}
            </span>
            <h2 className="font-serif text-2xl font-bold text-foreground">{section.title}</h2>
            <p className="text-sm mt-1" style={{ color: "hsl(220 15% 50%)" }}>{section.subtitle}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="font-serif text-3xl font-bold" style={{ color }}>
              {answeredCount}<span className="text-lg font-normal" style={{ color: "hsl(220 15% 45%)" }}>/{total}</span>
            </div>
            <div className="text-xs mt-0.5" style={{ color: "hsl(220 15% 45%)" }}>answered</div>
          </div>
        </div>

        {/* Section progress */}
        <div className="h-1 rounded-full overflow-hidden" style={{ background: "hsl(228 25% 14%)" }}>
          <div className="h-full rounded-full transition-all duration-500"
            style={{ width: `${(answeredCount / total) * 100}%`, background: `linear-gradient(90deg, ${color}80, ${color})` }} />
        </div>

        <div>
          {section.questions.map((q, qi) =>
            q.type === "mcq" ? (
              <MCQQuestion key={q.key} text={q.text} options={q.options} value={ans[q.key]} onChange={v => setAnswer(sectionKey, q.key, v)} index={qi} />
            ) : (
              <LikertQuestion key={q.key} text={q.text} options={q.options} value={ans[q.key]} onChange={v => setAnswer(sectionKey, q.key, v)} index={qi} />
            )
          )}
        </div>
      </div>
    );
  };

  // ─── REVIEW STEP ───
  const renderReview = () => {
    const infoFilled = userInfo.fullName && userInfo.age && userInfo.gender && userInfo.education &&
      userInfo.stream && userInfo.occupation && userInfo.city && userInfo.state && userInfo.phone;

    const sectionStatus = SECTIONS.map((s, i) => {
      const sectionKey = sectionKeys[i];
      const ans = answers[sectionKey];
      const answered = s.questions.filter(q => ans[q.key] !== undefined).length;
      return { ...s, answered, total: s.questions.length, complete: answered === s.questions.length, color: SECTION_COLORS[i] };
    });

    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-serif text-3xl font-bold mb-2">Almost There!</h2>
          <p className="text-sm" style={{ color: "hsl(220 15% 50%)" }}>Review your completion status before we generate your report.</p>
        </div>

        <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid hsl(228 25% 16%)" }}>
          {/* Basic info row */}
          <div className="flex items-center justify-between p-4" style={{ background: "hsl(228 35% 9%)" }}>
            <div className="flex items-center gap-3">
              {infoFilled
                ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                : <AlertCircle className="w-4 h-4 text-amber-400" />}
              <span className="text-sm font-medium">Basic Information</span>
            </div>
            {!infoFilled && (
              <button onClick={() => { setStep(0); scrollTop(); }}
                className="text-xs px-3 py-1 rounded-full transition-all"
                style={{ color: "hsl(42 72% 58%)", border: "1px solid hsl(42 72% 58% / 0.3)" }}>
                Complete
              </button>
            )}
          </div>
          {/* Divider */}
          <div className="h-px" style={{ background: "hsl(228 25% 14%)" }} />
          {/* Section rows */}
          {sectionStatus.map((s, i) => (
            <div key={s.id}>
              <div className="flex items-center justify-between p-4" style={{ background: "hsl(228 35% 9%)" }}>
                <div className="flex items-center gap-3">
                  {s.complete
                    ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    : <AlertCircle className="w-4 h-4 text-amber-400" />}
                  <span className="text-sm font-medium" style={{ color: s.complete ? "hsl(38 30% 94%)" : "hsl(38 30% 80%)" }}>{s.title}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ background: `${s.color}12`, color: s.color }}>
                    {s.answered}/{s.total}
                  </span>
                </div>
                {!s.complete && (
                  <button onClick={() => { setStep(i + 1); scrollTop(); }}
                    className="text-xs px-3 py-1 rounded-full transition-all"
                    style={{ color: "hsl(42 72% 58%)", border: "1px solid hsl(42 72% 58% / 0.3)" }}>
                    Continue
                  </button>
                )}
              </div>
              {i < sectionStatus.length - 1 && <div className="h-px" style={{ background: "hsl(228 25% 14%)" }} />}
            </div>
          ))}
        </div>

        <div className="rounded-2xl p-5 text-sm leading-relaxed" style={{ background: "hsl(42 72% 58% / 0.06)", border: "1px solid hsl(42 72% 58% / 0.15)", color: "hsl(220 15% 60%)" }}>
          By submitting, your responses are analyzed by DeepSeek AI to generate a personalized career report. This typically takes <strong style={{ color: "hsl(38 30% 88%)" }}>1–2 minutes</strong>.
        </div>

        <button
          onClick={handleSubmit}
          disabled={createAssessment.isPending}
          className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl font-semibold text-base transition-all duration-300 hover:scale-[1.01] disabled:opacity-60 disabled:pointer-events-none"
          style={{
            background: "linear-gradient(135deg, #D4A44C, #F0C060, #C8923A)",
            color: "hsl(228 35% 7%)",
            boxShadow: "0 8px 32px hsl(42 72% 58% / 0.3)"
          }}>
          {createAssessment.isPending
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
            : <><Sparkles className="w-4 h-4" /> Submit & Generate AI Report</>}
        </button>
      </div>
    );
  };

  const currentSectionAnsweredCount = () => {
    if (step === 0) return 0;
    if (step >= 1 && step <= 5) {
      const key = sectionKeys[step - 1];
      return Object.keys(answers[key]).length;
    }
    return 0;
  };

  return (
    <div className="min-h-screen" style={{ background: "hsl(228 35% 7%)" }} ref={topRef}>

      {/* ─── STICKY HEADER ─── */}
      <header className="sticky top-0 z-50 px-6 py-4" style={{ background: "hsl(228 35% 7% / 0.92)", backdropFilter: "blur(20px)", borderBottom: "1px solid hsl(228 25% 14%)" }}>
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" style={{ color: "hsl(42 72% 58%)" }} />
              <span className="font-serif font-bold tracking-[0.18em] text-xs" style={{ color: "hsl(42 72% 58%)" }}>PANDITAIN</span>
            </div>
            <span className="text-xs font-mono" style={{ color: "hsl(220 15% 45%)" }}>
              Step <span style={{ color: "hsl(38 30% 88%)" }}>{step + 1}</span>/{totalSteps}
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-0.5 rounded-full overflow-hidden" style={{ background: "hsl(228 25% 16%)" }}>
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, background: "linear-gradient(90deg, #D4A44C, #F0C060)" }} />
          </div>

          {/* Step pills */}
          <div className="hidden sm:flex gap-1 mt-3">
            {STEP_LABELS.map((label, i) => (
              <div key={i} className="flex-1 text-center text-[9px] py-1 rounded-full font-medium transition-all"
                style={{
                  background: i < step ? "hsl(42 72% 58% / 0.15)" : i === step ? "hsl(42 72% 58%)" : "hsl(228 25% 14%)",
                  color: i < step ? "hsl(42 72% 58%)" : i === step ? "hsl(228 35% 7%)" : "hsl(220 15% 35%)",
                }}>
                {label}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ─── CONTENT ─── */}
      <main className="max-w-3xl mx-auto px-4 py-8 pb-32">
        {step === 0 && renderUserInfo()}
        {step >= 1 && step <= 5 && renderSection(step - 1)}
        {step === 6 && renderReview()}
      </main>

      {/* ─── FIXED NAV ─── */}
      <div className="fixed bottom-0 left-0 right-0 z-50 px-6 py-4"
        style={{ background: "hsl(228 35% 7% / 0.95)", backdropFilter: "blur(20px)", borderTop: "1px solid hsl(228 25% 14%)" }}>
        <div className="max-w-3xl mx-auto flex justify-between items-center gap-4">
          <button
            onClick={goPrev}
            disabled={step === 0}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-30 disabled:pointer-events-none"
            style={{ border: "1px solid hsl(228 25% 20%)", color: "hsl(220 15% 55%)" }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "hsl(228 25% 28%)"; (e.currentTarget as HTMLElement).style.color = "hsl(38 30% 88%)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "hsl(228 25% 20%)"; (e.currentTarget as HTMLElement).style.color = "hsl(220 15% 55%)"; }}>
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {step >= 1 && step <= 5 && (
            <div className="text-xs font-mono text-center" style={{ color: "hsl(220 15% 40%)" }}>
              {currentSectionAnsweredCount()} / {SECTIONS[step - 1]?.questions.length} answered
            </div>
          )}

          {step < 6 && (
            <button
              onClick={goNext}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-[1.03]"
              style={{
                background: "linear-gradient(135deg, #D4A44C, #F0C060)",
                color: "hsl(228 35% 7%)",
                boxShadow: "0 4px 16px hsl(42 72% 58% / 0.25)"
              }}>
              {step === 5 ? "Review" : "Next"}
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
