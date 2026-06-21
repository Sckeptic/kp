import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useGetSettings } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const { data: settings } = useGetSettings();
  const [location] = useLocation();

  useEffect(() => {
    const auth = localStorage.getItem("admin_authenticated");
    if (auth === "true") setIsAuthenticated(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (settings && password === settings.adminPassword) {
      localStorage.setItem("admin_authenticated", "true");
      setIsAuthenticated(true);
    } else {
      alert("Invalid password");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <form onSubmit={handleLogin} className="p-8 bg-card border border-border rounded-lg shadow-xl w-full max-w-sm space-y-4">
          <h2 className="text-2xl font-serif text-primary text-center mb-6">Consultant Access</h2>
          <Input 
            type="password" 
            placeholder="Enter master password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-background"
          />
          <Button type="submit" className="w-full bg-primary text-primary-foreground">Access Portal</Button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-card border-r border-border p-6 flex flex-col">
        <div className="text-2xl font-serif text-primary font-bold mb-10 tracking-wide">PANDITAIN</div>
        <nav className="space-y-2 flex-1">
          <Link href="/admin/dashboard" className={`block px-4 py-2 rounded-md transition-colors ${location === '/admin/dashboard' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>Dashboard</Link>
          <Link href="/admin/submissions" className={`block px-4 py-2 rounded-md transition-colors ${location.startsWith('/admin/submissions') ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>Submissions</Link>
          <Link href="/admin/questions" className={`block px-4 py-2 rounded-md transition-colors ${location === '/admin/questions' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>Questions</Link>
          <Link href="/admin/settings" className={`block px-4 py-2 rounded-md transition-colors ${location === '/admin/settings' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>Settings</Link>
        </nav>
        <Button variant="ghost" className="text-muted-foreground justify-start mt-auto" onClick={() => {
          localStorage.removeItem("admin_authenticated");
          setIsAuthenticated(false);
        }}>Sign Out</Button>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
