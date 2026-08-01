import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import api from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, Receipt, CalendarClock, Check, Trash2, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";

export default function Notifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => { try { const { data } = await api.get("/notifications"); setItems(data.notifications || []); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const markAll = async () => { await api.post("/notifications/read-all"); load(); };
  const del = async (id) => { await api.delete(`/notifications/${id}`); load(); };
  const markRead = async (id) => { await api.post(`/notifications/${id}/read`); load(); };

  const hasUnread = items.some(i => !i.read);

  return (
    <MobileShell title="Notifications" right={hasUnread ? <Button size="sm" variant="ghost" className="rounded-xl" onClick={markAll} data-testid="notifications-mark-all-button"><Check className="h-4 w-4 mr-1"/>Read all</Button> : null}>
      {!user?.automation_mode && (
        <Card className="rounded-2xl border-primary/30 bg-accent/30 p-4 mb-4">
          <div className="flex items-center gap-2 mb-1"><Sparkles className="h-4 w-4 text-primary"/><p className="text-sm font-semibold">Smart notifications are a Pro feature</p></div>
          <p className="text-xs text-muted-foreground mb-3">Full Automation Mode auto-nudges you before bills are due and events start.</p>
          <Button size="sm" className="rounded-xl" onClick={()=>navigate("/pricing")} data-testid="notifications-upgrade-button">Unlock for $9.99/mo</Button>
        </Card>
      )}
      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-primary"/></div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center text-center py-12">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary mb-3"><Bell className="h-7 w-7 text-muted-foreground"/></div>
          <p className="text-sm font-medium">You're all caught up</p>
          <p className="text-xs text-muted-foreground mt-1 max-w-[260px]">Nudges for bills due soon and upcoming events will show up here.</p>
        </div>
      ) : (
        <div className="space-y-2" data-testid="notifications-list">
          {items.map((n) => (
            <Card key={n.id} onClick={()=>!n.read && markRead(n.id)} data-testid="notification-item"
              className={`rounded-2xl border-border/70 p-3 flex items-start gap-3 ${!n.read ? "bg-accent/30 border-primary/25" : ""}`}>
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${n.type==="bill_due"?"bg-[hsl(43_96%_56%/0.18)] text-[hsl(30_80%_35%)]":"bg-accent text-primary"}`}>
                {n.type === "bill_due" ? <Receipt className="h-4 w-4"/> : <CalendarClock className="h-4 w-4"/>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.body}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{safeDate(n.created_at)}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {!n.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={(e)=>{ e.stopPropagation(); del(n.id); }}><Trash2 className="h-4 w-4"/></Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </MobileShell>
  );
}
function safeDate(s){ try { return format(parseISO(s), "MMM d, h:mma"); } catch { return ""; } }
