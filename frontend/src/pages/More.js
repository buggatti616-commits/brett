import { MobileShell } from "@/components/MobileShell";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { PenLine, ClipboardList, Bell, Crown, User, Settings as SettingsIcon, ChevronRight } from "lucide-react";

const items = [
  { label: "Email Writer", desc: "Draft emails with AI", icon: PenLine, to: "/email-writer", testid: "more-email-writer" },
  { label: "Form Autofill", desc: "Fill forms from your profile", icon: ClipboardList, to: "/form-autofill", testid: "more-form-autofill" },
  { label: "Reminders", desc: "Never forget a thing", icon: Bell, to: "/reminders", testid: "more-reminders" },
  { label: "Profile", desc: "Your personal details", icon: User, to: "/profile", testid: "more-profile" },
  { label: "Full Automation Mode", desc: "$9.99/mo – unlock everything", icon: Crown, to: "/pricing", testid: "more-pricing", highlight: true },
  { label: "Settings", desc: "Account & preferences", icon: SettingsIcon, to: "/settings", testid: "more-settings" },
];

export default function More() {
  const navigate = useNavigate();
  return (
    <MobileShell title="More">
      <div className="space-y-2">
        {items.map((it)=>(
          <Card key={it.label} onClick={()=>navigate(it.to)} data-testid={it.testid}
            className={`rounded-2xl border-border/70 p-4 flex items-center gap-3 cursor-pointer hover:bg-accent/40 ${it.highlight?"border-primary/40 bg-accent/30":""}`}>
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${it.highlight?"bg-primary text-primary-foreground":"bg-secondary text-primary"}`}><it.icon className="h-5 w-5"/></div>
            <div className="flex-1"><p className="text-sm font-medium">{it.label}</p><p className="text-xs text-muted-foreground">{it.desc}</p></div>
            <ChevronRight className="h-4 w-4 text-muted-foreground"/>
          </Card>
        ))}
      </div>
    </MobileShell>
  );
}
