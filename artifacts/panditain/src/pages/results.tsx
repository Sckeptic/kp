import { useParams, Link } from "wouter";
import { useGetAssessment, useGetReport, getGetReportQueryKey, getGetAssessmentQueryKey } from "@workspace/api-client-react";
import { Download, Loader2, CheckCircle, XCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CareerRec {
  career: string;
  compatibility: number;
  whyItMatches: string;
  requiredSkills: string[];
  missingSkills: string[];
  certifications: string[];
  growthPotential: string;
  salaryRange: string;
}

interface RoadmapPlan {
  skills: string[];
  courses: string[];
  certifications: string[];
  activities: string[];
  targets: string[];
}

function ScoreBar({ label, score, color = "bg-primary" }: { label: string; score: number; color?: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-bold text-foreground">{score}<span className="text-muted-foreground font-normal">/100</span></span>
      </div>
      <div className="h-2 bg-border/40 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

function SectionCard({ title, children, accent = false }: { title: string; children: React.ReactNode; accent?: boolean }) {
  return (
    <div className={`rounded-xl border p-6 space-y-3 ${accent ? "border-primary/30 bg-primary/5" : "border-border/50 bg-card/50"}`}>
      <h2 className="text-lg font-serif font-bold text-foreground">{title}</h2>
      {children}
    </div>
  );
}

function RoadmapSection({ label, period, plan }: { label: string; period: string; plan: RoadmapPlan }) {
  const items: [string, string[]][] = [
    ["Skills to Learn", plan.skills],
    ["Courses", plan.courses],
    ["Certifications", plan.certifications],
    ["Activities", plan.activities],
    ["Targets", plan.targets],
  ];
  return (
    <div className="border border-border/50 rounded-xl overflow-hidden">
      <div className="bg-primary/10 border-b border-border/50 px-5 py-3 flex items-center gap-3">
        <span className="text-primary font-bold text-sm font-mono">{label}</span>
        <span className="text-foreground font-serif font-semibold">{period}</span>
      </div>
      <div className="p-5 grid sm:grid-cols-2 gap-4">
        {items.map(([heading, list]) =>
          list?.length ? (
            <div key={heading}>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{heading}</p>
              <ul className="space-y-1">
                {list.map((item, i) => (
                  <li key={i} className="text-sm text-foreground/80 flex gap-2">
                    <span className="text-primary mt-0.5 flex-shrink-0">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null
        )}
      </div>
    </div>
  );
}

function AnalyzingState({ name }: { name: string }) {
  const steps = [
    "Evaluating personality profile...",
    "Mapping aptitude indicators...",
    "Matching career interest patterns...",
    "Analyzing work style preferences...",
    "Assessing skill gaps...",
    "Generating career recommendations...",
    "Building your personalized roadmap...",
  ];
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-8">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="relative w-20 h-20 mx-auto">
          <div className="absolute inset-0 border-2 border-primary/20 rounded-full" />
          <div className="absolute inset-0 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <div className="absolute inset-3 border-2 border-primary/30 border-b-transparent rounded-full animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
        </div>
        <div>
          <h2 className="text-2xl font-serif font-bold text-primary mb-2">Analyzing {name}'s Profile</h2>
          <p className="text-muted-foreground text-sm">Our AI is deeply analyzing your responses across all 5 sections. This takes 1–2 minutes.</p>
        </div>
        <div className="bg-card/50 border border-border/50 rounded-xl p-5 text-left space-y-2">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary flex-shrink-0" style={{ animationDelay: `${i * 0.2}s` }} />
              {s}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Do not close this tab — the report will appear automatically when ready.</p>
      </div>
    </div>
  );
}

export default function Results() {
  const { id } = useParams();
  const assessmentId = parseInt(id || "0", 10);

  const { data: assessment } = useGetAssessment(assessmentId, {
    query: {
      enabled: !!assessmentId,
      queryKey: getGetAssessmentQueryKey(assessmentId),
      refetchInterval: (q: any) => {
        const status = q.state.data?.status;
        return status === "completed" || status === "failed" ? false : 3000;
      },
    },
  });

  const { data: report, isLoading } = useGetReport(assessmentId, {
    query: {
      enabled: !!assessmentId && assessment?.status === "completed",
      queryKey: getGetReportQueryKey(assessmentId),
    },
  });

  if (!assessment || assessment.status === "pending" || assessment.status === "analyzing") {
    return <AnalyzingState name={assessment?.fullName || "Your"} />;
  }

  if (assessment.status === "failed") {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8 text-center">
        <XCircle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Analysis Failed</h2>
        <p className="text-muted-foreground mb-6">There was an error generating your report. Please check that the API key is valid.</p>
        <Link href="/">
          <Button variant="outline">Go Back Home</Button>
        </Link>
      </div>
    );
  }

  if (isLoading || !report) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const topCareers = (report.topCareers || []) as CareerRec[];
  const careersToAvoid = (report.careersToAvoid || []) as { career: string; reason: string }[];
  const roadmap30 = report.roadmap30Day as RoadmapPlan;
  const roadmap90 = report.roadmap90Day as RoadmapPlan;
  const roadmap6m = report.roadmap6Month as RoadmapPlan;
  const roadmap1y = report.roadmap1Year as RoadmapPlan;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border/40 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/">
            <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="font-serif font-bold tracking-wider text-base text-primary">PANDITAIN</span>
            </button>
          </Link>
          <a href={`/api/assessments/${assessmentId}/pdf`} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" className="gap-2 border-primary/40 text-primary hover:bg-primary/10">
              <Download className="w-3.5 h-3.5" />
              Download PDF
            </Button>
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-10 space-y-10">
        {/* Title block */}
        <div className="border-b border-border/40 pb-8">
          <p className="text-xs font-mono text-muted-foreground mb-2 uppercase tracking-widest">Career Intelligence Report</p>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-2">{assessment.fullName}</h1>
          <p className="text-muted-foreground">{assessment.education} · {assessment.occupation} · {assessment.city}, {assessment.state}</p>
        </div>

        {/* Scores grid */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-card/50 border border-border/50 rounded-xl p-6 space-y-4">
            <h2 className="font-serif font-bold text-foreground text-lg">Assessment Scores</h2>
            <ScoreBar label="Personality" score={Math.round(assessment.personalityScore ?? 0)} color="bg-blue-500" />
            <ScoreBar label="Aptitude" score={Math.round(assessment.aptitudeScore ?? 0)} color="bg-emerald-500" />
            <ScoreBar label="Career Interest" score={Math.round(assessment.interestScore ?? 0)} color="bg-violet-500" />
            <ScoreBar label="Work Style" score={Math.round(assessment.workStyleScore ?? 0)} color="bg-amber-500" />
            <ScoreBar label="Skills" score={Math.round(assessment.skillScore ?? 0)} color="bg-rose-500" />
          </div>
          <div className="bg-primary/5 border border-primary/30 rounded-xl p-6 flex flex-col items-center justify-center text-center">
            <p className="text-sm text-muted-foreground mb-2 font-medium uppercase tracking-wide">Overall Score</p>
            <div className="text-7xl font-serif font-bold text-primary mb-1">{Math.round(assessment.overallScore ?? 0)}</div>
            <div className="text-muted-foreground text-sm mb-4">out of 100</div>
            <div className="w-full h-3 bg-border/40 rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${assessment.overallScore ?? 0}%` }} />
            </div>
            <p className="text-xs text-muted-foreground mt-3">AI Confidence: <span className="text-foreground font-medium">{report.confidenceScore}/100</span></p>
          </div>
        </div>

        {/* Executive Summary */}
        <SectionCard title="Executive Summary" accent>
          <p className="text-foreground/80 leading-relaxed whitespace-pre-line text-sm">{report.executiveSummary}</p>
        </SectionCard>

        {/* 2-col analysis sections */}
        <div className="grid md:grid-cols-2 gap-5">
          <SectionCard title="Personality Profile">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.personalityProfile}</p>
          </SectionCard>
          <SectionCard title="Aptitude Profile">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.aptitudeProfile}</p>
          </SectionCard>
          <SectionCard title="Career Interest Profile">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.careerInterestProfile}</p>
          </SectionCard>
          <SectionCard title="Work Style Analysis">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.workStyleAnalysis}</p>
          </SectionCard>
          <SectionCard title="Strengths">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.strengthAnalysis}</p>
          </SectionCard>
          <SectionCard title="Areas for Development">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.weaknessAnalysis}</p>
          </SectionCard>
          <SectionCard title="Hidden Potential">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.hiddenPotential}</p>
          </SectionCard>
          <SectionCard title="Blind Spots">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.blindSpots}</p>
          </SectionCard>
          <SectionCard title="Skill Gap Analysis">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.skillGapAnalysis}</p>
          </SectionCard>
          <SectionCard title="Career Growth Potential">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.careerGrowthPotential}</p>
          </SectionCard>
          <SectionCard title="Risk Factors">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.riskFactors}</p>
          </SectionCard>
          <SectionCard title="Development Recommendations">
            <p className="text-sm text-foreground/75 leading-relaxed">{report.developmentRecommendations}</p>
          </SectionCard>
        </div>

        {/* Top 10 careers */}
        <div>
          <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Top 10 Career Recommendations</h2>
          <div className="space-y-4">
            {topCareers.map((c, i) => (
              <div key={i} className="border border-border/50 bg-card/40 rounded-xl p-5 hover:border-primary/30 transition-colors">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">{i + 1}</span>
                    <h3 className="font-serif font-bold text-foreground text-lg leading-tight">{c.career}</h3>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xl font-bold text-primary">{c.compatibility}%</div>
                    <div className="text-xs text-muted-foreground">match</div>
                  </div>
                </div>
                <div className="mb-3 h-1.5 bg-border/40 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${c.compatibility}%` }} />
                </div>
                <p className="text-sm text-foreground/75 mb-4 leading-relaxed">{c.whyItMatches}</p>
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-muted-foreground font-semibold uppercase tracking-wider mb-1.5">Required Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.requiredSkills?.map((s, j) => (
                        <span key={j} className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-md">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground font-semibold uppercase tracking-wider mb-1.5">Skills to Develop</p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.missingSkills?.map((s, j) => (
                        <span key={j} className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-md">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground font-semibold uppercase tracking-wider mb-1.5">Certifications</p>
                    <div className="flex flex-wrap gap-1.5">
                      {c.certifications?.map((s, j) => (
                        <span key={j} className="bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-md">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div>
                      <p className="text-muted-foreground font-semibold uppercase tracking-wider mb-1">Salary Range</p>
                      <span className="text-foreground font-medium">{c.salaryRange}</span>
                    </div>
                    <div>
                      <p className="text-muted-foreground font-semibold uppercase tracking-wider mb-1">Growth</p>
                      <span className="text-emerald-400 font-medium">{c.growthPotential}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Careers to Avoid */}
        <div>
          <h2 className="text-2xl font-serif font-bold text-foreground mb-5">Careers to Avoid</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {careersToAvoid.map((c, i) => (
              <div key={i} className="border border-destructive/20 bg-destructive/5 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <XCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                  <h3 className="font-semibold text-foreground text-sm">{c.career}</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{c.reason}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Roadmap */}
        <div>
          <h2 className="text-2xl font-serif font-bold text-foreground mb-5">Your Personalized Roadmap</h2>
          <div className="space-y-4">
            <RoadmapSection label="30 DAYS" period="Immediate Action Plan" plan={roadmap30} />
            <RoadmapSection label="90 DAYS" period="Short-Term Goals" plan={roadmap90} />
            <RoadmapSection label="6 MONTHS" period="Mid-Term Development" plan={roadmap6m} />
            <RoadmapSection label="1 YEAR" period="Long-Term Vision" plan={roadmap1y} />
          </div>
        </div>

        {/* Download */}
        <div className="border-t border-border/40 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-serif font-bold text-foreground">Save your report</p>
            <p className="text-sm text-muted-foreground">Download a PDF copy of this full report.</p>
          </div>
          <a href={`/api/assessments/${assessmentId}/pdf`} target="_blank" rel="noopener noreferrer">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 font-semibold px-6">
              <Download className="w-4 h-4" />
              Download PDF Report
            </Button>
          </a>
        </div>
      </main>
    </div>
  );
}
