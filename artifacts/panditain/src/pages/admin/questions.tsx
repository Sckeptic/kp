import { useListQuestions } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";

export default function AdminQuestions() {
  const { data: questionBank, isLoading } = useListQuestions();

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-serif text-foreground font-bold">Question Bank</h1>
      <p className="text-muted-foreground">Manage the assessment questions.</p>
      
      <div className="bg-card border border-border rounded-lg p-8 text-center text-muted-foreground">
        Question editor interface to be implemented. 
        Shows all {questionBank?.personality.length} personality questions and others.
      </div>
    </div>
  );
}
