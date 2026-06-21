import { useGetSettings, useUpdateSettings, useTestTelegram } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettings() {
  const { data: settings } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const testTelegram = useTestTelegram();
  const { toast } = useToast();

  const handleTest = async () => {
    try {
      const res = await testTelegram.mutateAsync();
      toast({ title: "Telegram Test", description: res.message });
    } catch (e) {
      toast({ title: "Test Failed", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <h1 className="text-3xl font-serif text-foreground font-bold">Settings</h1>
      
      <div className="bg-card border border-border p-6 rounded-lg space-y-6">
        <div className="space-y-4">
          <h2 className="text-xl font-serif text-primary">Telegram Notifications</h2>
          <div className="space-y-2">
            <Label>Bot Token</Label>
            <Input defaultValue={settings?.telegramBotToken || ""} className="bg-background" />
          </div>
          <div className="space-y-2">
            <Label>Chat ID</Label>
            <Input defaultValue={settings?.telegramChatId || ""} className="bg-background" />
          </div>
          <Button variant="outline" className="border-primary text-primary" onClick={handleTest}>
            Test Telegram Connection
          </Button>
        </div>
      </div>
    </div>
  );
}
