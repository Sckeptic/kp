import { useListAssessments, getListAssessmentsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function AdminSubmissions() {
  const { data, isLoading } = useListAssessments({ page: 1, limit: 50 });

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-serif text-foreground font-bold">Submissions</h1>
        <Button variant="outline" className="border-primary text-primary">Export CSV</Button>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary text-muted-foreground">
            <tr>
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">Education</th>
              <th className="px-6 py-4 font-medium">City</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(data?.items || []).map(assessment => (
              <tr key={assessment.id} className="hover:bg-secondary/50 transition-colors">
                <td className="px-6 py-4 text-foreground font-medium">{assessment.fullName}</td>
                <td className="px-6 py-4 text-muted-foreground">{assessment.education}</td>
                <td className="px-6 py-4 text-muted-foreground">{assessment.city}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    assessment.status === 'completed' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'
                  }`}>
                    {assessment.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-muted-foreground">
                  {new Date(assessment.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <Link href={`/admin/submissions/${assessment.id}`}>
                    <Button variant="ghost" size="sm" className="text-primary">View</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data?.items.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">No submissions yet.</div>
        )}
      </div>
    </div>
  );
}
