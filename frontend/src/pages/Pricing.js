import { MobileShell } from "@/components/MobileShell";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Sparkles } from "lucide-react";
import { toast } from "sonner";

const FREE = ["Manual scheduling & reminders", "3 AI email drafts / month", "Basic bill tracking"];
const PRO = [
  "Unlimited AI email drafts",
  "AI budget generation & tips",
  "Natural-language scheduling",
  "Smart form autofill",
  "AI reminder suggestions",
  "Priority AI assistant",
];

export default function Pricing() {
  const { user, setAutomation } = useAuth();
  const upgrade = async () => {
    await setAutomation(true);
    toast.success("Full Automation Mode enabled!");
  };
  return (
    <MobileShell title="Upgrade">
      <div className="relative overflow-hidden rounded-3xl p-6 border border-primary/30 mb-5 bg-[radial-gradient(600px_circle_at_20%_-20%,rgba(20,184,166,0.22),transparent_55%),radial-gradient(500px_circle_at_100%_0%,rgba(245,158,11,0.14),transparent_55%)]">
        <div className="flex items-center gap-2 mb-2"><Crown className="h-5 w-5 text-[hsl(43_96%_45%)]"/><span className="text-sm font-semibold">Full Automation Mode</span></div>
        <div className="flex items-end gap-1"><span className="text-4xl font-semibold font-display">$9.99</span><span className="text-muted-foreground mb-1">/month</span></div>
        <p className="text-sm text-muted-foreground mt-2">Let AI agents handle your scheduling, emails, budgets, forms and reminders \u2014 automatically.</p>
        {user?.automation_mode ? (
          <Badge className="mt-4 rounded-full bg-primary text-primary-foreground" data-testid="pricing-active-badge"><Check className="h-3 w-3 mr-1"/>Active</Badge>
        ) : (
          <Button className="w-full h-11 rounded-xl mt-4" onClick={upgrade} data-testid="pricing-upgrade-cta-button"><Sparkles className="h-4 w-4 mr-2"/>Enable Full Automation</Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3" data-testid="pricing-feature-comparison">
        <Card className="rounded-2xl border-primary/30 p-4" data-testid="pricing-plan-card">
          <div className="flex items-center gap-2 mb-3"><Crown className="h-4 w-4 text-[hsl(43_96%_45%)]"/><span className="font-semibold">Pro</span><Badge className="ml-auto rounded-full bg-accent text-accent-foreground text-[10px]">Recommended</Badge></div>
          <ul className="space-y-2">{PRO.map(f=>(<li key={f} className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-primary shrink-0"/>{f}</li>))}</ul>
        </Card>
        <Card className="rounded-2xl border-border/70 p-4">
          <div className="flex items-center gap-2 mb-3"><span className="font-semibold">Free</span></div>
          <ul className="space-y-2">{FREE.map(f=>(<li key={f} className="flex items-center gap-2 text-sm text-muted-foreground"><Check className="h-4 w-4 shrink-0"/>{f}</li>))}</ul>
        </Card>
      </div>
      <p className="text-xs text-muted-foreground text-center mt-4">Cancel anytime. This is a demo \u2014 no real payment is taken.</p>
    </MobileShell>
  );
}
