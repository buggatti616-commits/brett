import { MobileShell } from "@/components/MobileShell";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { LogOut, Crown, User, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function Settings() {
  const { user, logout, setAutomation } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  useEffect(()=>{ const saved = localStorage.getItem("auto_theme"); if(saved==="dark"){ document.documentElement.classList.add("dark"); setDark(true);} }, []);
  const toggleTheme = (v)=>{ setDark(v); document.documentElement.classList.toggle("dark", v); localStorage.setItem("auto_theme", v?"dark":"light"); };
  const toggleAuto = async (v)=>{
    if (v && user?.subscription_status !== "active") { navigate("/pricing"); return; }
    try { await setAutomation(v); toast.success(v?"Automation on":"Automation off"); }
    catch(e){ if(e?.response?.status===402){ navigate("/pricing"); } else { toast.error("Could not update"); } }
  };

  return (
    <MobileShell title="Settings">
      <Card className="rounded-2xl border-border/70 p-4 mb-4 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-lg font-semibold">{(user?.name||"U").charAt(0).toUpperCase()}</div>
        <div className="flex-1"><p className="font-medium">{user?.name}</p><p className="text-sm text-muted-foreground">{user?.email}</p></div>
      </Card>

      <div className="space-y-2">
        <Card className="rounded-2xl border-border/70 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3"><Crown className="h-5 w-5 text-[hsl(43_96%_45%)]"/><div><Label>Full Automation Mode</Label><p className="text-xs text-muted-foreground">$9.99/mo features</p></div></div>
          <Switch checked={!!user?.automation_mode} onCheckedChange={toggleAuto} data-testid="settings-automation-switch"/>
        </Card>
        <Card className="rounded-2xl border-border/70 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">{dark?<Moon className="h-5 w-5"/>:<Sun className="h-5 w-5"/>}<Label>Dark mode</Label></div>
          <Switch checked={dark} onCheckedChange={toggleTheme} data-testid="settings-theme-toggle"/>
        </Card>
        <Card className="rounded-2xl border-border/70 p-4 flex items-center justify-between cursor-pointer" onClick={()=>navigate("/profile")}>
          <div className="flex items-center gap-3"><User className="h-5 w-5"/><Label className="cursor-pointer">Edit profile</Label></div>
        </Card>
      </div>

      <Button variant="outline" className="w-full h-11 rounded-xl mt-6 text-destructive border-destructive/30" onClick={logout} data-testid="settings-signout-button"><LogOut className="h-4 w-4 mr-2"/>Sign out</Button>
    </MobileShell>
  );
}
