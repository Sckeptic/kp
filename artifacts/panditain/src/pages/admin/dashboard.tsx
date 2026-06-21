import { useGetAdminStats } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetAdminStats();

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  if (!stats) return <div className="text-destructive">Failed to load stats.</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-serif text-foreground font-bold">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "Total Submissions", value: stats.totalSubmissions },
          { label: "Completed Reports", value: stats.completedReports },
          { label: "Pending Analysis", value: stats.pendingAnalysis },
          { label: "Avg Score", value: stats.avgOverallScore?.toFixed(1) }
        ].map(stat => (
          <div key={stat.label} className="bg-card border border-border p-6 rounded-lg shadow-sm">
            <div className="text-muted-foreground text-sm mb-2">{stat.label}</div>
            <div className="text-3xl font-bold text-primary">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        <div className="bg-card border border-border p-6 rounded-lg">
          <h2 className="text-xl font-serif mb-6 text-foreground">Top Careers</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.topCareers} layout="vertical" margin={{ left: 50 }}>
                <XAxis type="number" stroke="#888" />
                <YAxis dataKey="career" type="category" stroke="#888" />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
