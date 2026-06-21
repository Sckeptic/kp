import { useParams } from "wouter";
import { useGetAssessment, getGetAssessmentQueryKey } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";

export default function AdminSubmissionDetail() {
  const { id } = useParams();
  const { data: assessment, isLoading } = useGetAssessment(parseInt(id || "0", 10), {
    query: { enabled: !!id, queryKey: getGetAssessmentQueryKey(parseInt(id || "0", 10)) }
  });

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  if (!assessment) return <div className="text-destructive">Assessment not found.</div>;

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="text-3xl font-serif text-foreground font-bold">Submission Details</h1>
      
      <div className="grid grid-cols-2 gap-6 bg-card border border-border p-6 rounded-lg">
        <div>
          <div className="text-sm text-muted-foreground mb-1">Full Name</div>
          <div className="text-lg text-foreground font-medium">{assessment.fullName}</div>
        </div>
        <div>
          <div className="text-sm text-muted-foreground mb-1">Email</div>
          <div className="text-lg text-foreground font-medium">{assessment.email || 'N/A'}</div>
        </div>
        <div>
          <div className="text-sm text-muted-foreground mb-1">Education</div>
          <div className="text-lg text-foreground font-medium">{assessment.education}</div>
        </div>
        <div>
          <div className="text-sm text-muted-foreground mb-1">Status</div>
          <div className="text-lg text-primary font-medium uppercase tracking-wider">{assessment.status}</div>
        </div>
      </div>

      {assessment.report && (
        <div className="space-y-6 bg-card border border-border p-6 rounded-lg">
          <h2 className="text-2xl font-serif text-primary">Executive Summary</h2>
          <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
            {assessment.report.executiveSummary}
          </p>
        </div>
      )}
    </div>
  );
}
