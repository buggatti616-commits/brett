import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MobileShell } from "@/components/MobileShell";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Sparkles, CalendarPlus, Receipt, PenLine, Bell, Wallet, CalendarDays, ArrowRight, Crown } from "lucide-react";
import { format, parseISO } from "date-fns";

const money = (n) => `$${Number(n||0).toLocaleString(undefined,{minimumFractionDigits:0, maximumFractionDigits:2})}`;

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const res = await api.get("/dashboard"); setData(res.data); }
      finally { setLoading(false); }
    })();
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  };

  const quick = [
    { label: "Ask AI", icon: Sparkles, to: "/assistant", testid: "dashboard-quick-action-add-with-ai" },
    { label: "New event", icon: CalendarPlus, to: "/calendar", testid: "quick-new-event" },
    { label: "Add bill", icon: Receipt, to: "/money", testid: "quick-add-bill" },
    { label: "Write email", icon: PenLine, to: "/email-writer", testid: "quick-write-email" },
  ];

  return (
    <MobileShell title="Auto" right={<Button size="sm" variant="ghost" className="rounded-xl" data-testid="dashboard-upgrade-link" onClick={()=>navigate("/pricing")}><Crown className="h-4 w-4 mr-1 text-[hsl(43_96%_45%)]"/>Upgrade</Button>}>
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl p-5 border border-border/60 mb-5 bg-[radial-gradient(700px_circle_at_15%_-20%,rgba(20,184,166,0.20),transparent_55%),radial-gradient(600px_circle_at_100%_0%,rgba(245,158,11,0.12),transparent_55%)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{greeting()},</p>
            <h2 className="text-2xl font-semibold font-display tracking-tight">{user?.name || "there"}</h2>
          </div>
          <Badge className={`rounded-full ${user?.automation_mode?"bg-primary text-primary-foreground":"bg-secondary text-secondary-foreground"}`} data-testid="automation-status-badge">
            {user?.automation_mode ? "Automation: On" : "Automation: Off"}
          </Badge>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {quick.map((q) => (
            <motion.button whileTap={{ scale: 0.96 }} key={q.label} data-testid={q.testid} onClick={()=>navigate(q.to)}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-card/80 border border-border/60 px-2 py-3 text-[11px] font-medium hover:bg-accent/50">
              <q.icon className="h-5 w-5 text-primary" />
              <span className="text-center leading-tight">{q.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-[130px] rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {/* Upcoming events */}
          <Card className="col-span-2 rounded-2xl p-4 border-border/70" data-testid="dashboard-upcoming-events-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary"/><span className="text-sm font-semibold">Upcoming</span></div>
              <button onClick={()=>navigate("/calendar")} className="text-xs text-primary flex items-center gap-1">View <ArrowRight className="h-3 w-3"/></button>
            </div>
            {data?.upcoming_events?.length ? (
              <div className="space-y-2">
                {data.upcoming_events.map(e => (
                  <div key={e.id} className="flex items-center justify-between rounded-xl bg-secondary/60 px-3 py-2">
                    <div><p className="text-sm font-medium">{e.title}</p>{e.location && <p className="text-xs text-muted-foreground">{e.location}</p>}</div>
                    <span className="text-xs text-muted-foreground">{safeDate(e.start)}</span>
                  </div>
                ))}
              </div>
            ) : <EmptyMini text="No upcoming events" cta="Add with AI" onClick={()=>navigate("/calendar")} />}
          </Card>

          {/* Bills due */}
          <Card className="rounded-2xl p-4 h-[150px] border-border/70 flex flex-col justify-between" data-testid="dashboard-bills-due-card" onClick={()=>navigate("/money")}>
            <div className="flex items-center gap-2"><Receipt className="h-4 w-4 text-[hsl(43_96%_45%)]"/><span className="text-sm font-semibold">Bills due</span></div>
            <div>
              <p className="text-2xl font-semibold tabular-nums">{money(data?.total_unpaid)}</p>
              <p className="text-xs text-muted-foreground">{data?.unpaid_count||0} unpaid</p>
            </div>
          </Card>

          {/* Budget */}
          <Card className="rounded-2xl p-4 h-[150px] border-border/70 flex flex-col justify-between" data-testid="dashboard-budget-snapshot-card" onClick={()=>navigate("/money")}>
            <div className="flex items-center gap-2"><Wallet className="h-4 w-4 text-primary"/><span className="text-sm font-semibold">Budget</span></div>
            <div>
              {data?.budget?.result?.monthly_income ? (
                <><p className="text-2xl font-semibold tabular-nums">{money(data.budget.result.recommended_savings)}</p><p className="text-xs text-muted-foreground">recommended savings</p></>
              ) : (<p className="text-xs text-muted-foreground">Tap to generate an AI budget</p>)}
            </div>
          </Card>

          {/* Reminders */}
          <Card className="col-span-2 rounded-2xl p-4 border-border/70" data-testid="dashboard-reminders-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2"><Bell className="h-4 w-4 text-primary"/><span className="text-sm font-semibold">Reminders</span></div>
              <button onClick={()=>navigate("/reminders")} className="text-xs text-primary flex items-center gap-1">View <ArrowRight className="h-3 w-3"/></button>
            </div>
            {data?.active_reminders?.length ? (
              <div className="space-y-2">
                {data.active_reminders.map(r => (
                  <div key={r.id} className="flex items-center justify-between rounded-xl bg-secondary/60 px-3 py-2">
                    <p className="text-sm">{r.title}</p>
                    <Badge variant="outline" className="text-[10px]">{r.priority}</Badge>
                  </div>
                ))}
              </div>
            ) : <EmptyMini text="You're all caught up" cta="Add reminder" onClick={()=>navigate("/reminders")} />}
          </Card>
        </div>
      )}
    </MobileShell>
  );
}

function safeDate(s){ try { return format(parseISO(s), "MMM d, h:mma"); } catch { return ""; } }
function EmptyMini({ text, cta, onClick }){
  return (
    <div className="flex flex-col items-start gap-2 py-2">
      <p className="text-sm text-muted-foreground">{text}</p>
      <button onClick={onClick} className="text-xs font-medium text-primary">{cta} →</button>
    </div>
  );
}
