import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerFooter } from "@/components/ui/drawer";
import { Plus, Trash2, Loader2, Sparkles } from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";

export default function Reminders() {
  const [rems, setRems] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title:"", due_at:"", priority:"medium" });
  const [saving, setSaving] = useState(false);
  const [aiContext, setAiContext] = useState("");
  const [aiBusy, setAiBusy] = useState(false);

  const load = async () => { const { data } = await api.get("/reminders"); setRems(data); };
  useEffect(()=>{ load(); }, []);

  const save = async () => {
    if(!form.title){ toast.error("Enter a title"); return; }
    setSaving(true);
    try { await api.post("/reminders", { ...form, due_at: form.due_at? new Date(form.due_at).toISOString(): null }); toast.success("Reminder added"); setOpen(false); setForm({title:"",due_at:"",priority:"medium"}); load(); }
    catch(e){ toast.error("Failed"); } finally { setSaving(false); }
  };
  const toggle = async (r) => { await api.put(`/reminders/${r.id}`, { done: !r.done }); load(); };
  const del = async (id) => { await api.delete(`/reminders/${id}`); load(); };

  const aiSuggest = async () => {
    if(!aiContext.trim()){ toast.error("Describe what to remind you about"); return; }
    setAiBusy(true);
    try {
      const { data } = await api.post("/ai/reminders-suggest", { context: aiContext });
      for(const r of data.reminders){ await api.post("/reminders", { title:r.title, due_at:r.due_at||null, priority:r.priority||"medium", source:"ai" }); }
      toast.success(`Added ${data.reminders.length} reminders`); setAiContext(""); load();
    } catch(e){ toast.error("Couldn't generate reminders"); } finally { setAiBusy(false); }
  };

  const active = rems.filter(r=>!r.done); const done = rems.filter(r=>r.done);

  return (
    <MobileShell title="Reminders" right={
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild><Button size="sm" className="rounded-xl" data-testid="reminders-add-button"><Plus className="h-4 w-4 mr-1"/>Add</Button></DrawerTrigger>
        <DrawerContent className="rounded-t-3xl">
          <DrawerHeader><DrawerTitle>Add reminder</DrawerTitle></DrawerHeader>
          <div className="px-4 space-y-4">
            <div className="space-y-2"><Label>Title</Label><Input data-testid="reminder-title-input" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} className="h-11 rounded-xl"/></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>Due</Label><Input type="datetime-local" data-testid="reminder-due-input" value={form.due_at} onChange={(e)=>setForm({...form,due_at:e.target.value})} className="h-11 rounded-xl"/></div>
              <div className="space-y-2"><Label>Priority</Label>
                <Select value={form.priority} onValueChange={(v)=>setForm({...form,priority:v})}><SelectTrigger className="h-11 rounded-xl" data-testid="reminder-priority-select"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem></SelectContent></Select>
              </div>
            </div>
          </div>
          <DrawerFooter><Button onClick={save} disabled={saving} className="w-full h-11 rounded-xl" data-testid="reminder-save-button">{saving?<Loader2 className="h-4 w-4 animate-spin"/>:"Save"}</Button></DrawerFooter>
        </DrawerContent>
      </Drawer>
    }>
      <Card className="rounded-2xl border border-primary/30 bg-accent/40 p-3 mb-4 space-y-2">
        <Label className="flex items-center gap-1 text-primary"><Sparkles className="h-3.5 w-3.5"/> AI reminders</Label>
        <div className="flex gap-2">
          <Input data-testid="reminders-ai-input" value={aiContext} onChange={(e)=>setAiContext(e.target.value)} placeholder="e.g. Rent due 1st, dentist next week" className="h-11 rounded-xl bg-background"/>
          <Button onClick={aiSuggest} disabled={aiBusy} className="rounded-xl shrink-0" data-testid="reminders-ai-button">{aiBusy?<Loader2 className="h-4 w-4 animate-spin"/>:"Create"}</Button>
        </div>
      </Card>

      <div className="space-y-2" data-testid="reminders-list">
        {active.length===0 && done.length===0 && (<Card className="rounded-2xl border-dashed p-6 text-center"><p className="text-sm text-muted-foreground">No reminders yet.</p></Card>)}
        {active.map((r)=>(
          <Card key={r.id} className="rounded-2xl border-border/70 p-3 flex items-center gap-3" data-testid="reminder-card">
            <Checkbox checked={r.done} onCheckedChange={()=>toggle(r)} data-testid="reminder-complete-checkbox"/>
            <div className="flex-1"><p className="text-sm font-medium">{r.title}</p>{r.due_at && <p className="text-xs text-muted-foreground">{safeDate(r.due_at)}</p>}</div>
            <Badge variant="outline" className={`text-[10px] ${r.priority==="high"?"border-destructive/40 text-destructive":""}`}>{r.priority}</Badge>
            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={()=>del(r.id)} data-testid="reminder-dismiss-button"><Trash2 className="h-4 w-4"/></Button>
          </Card>
        ))}
        {done.length>0 && <p className="text-xs text-muted-foreground pt-2 pb-1">Completed</p>}
        {done.map((r)=>(
          <Card key={r.id} className="rounded-2xl border-border/60 p-3 flex items-center gap-3 opacity-60">
            <Checkbox checked onCheckedChange={()=>toggle(r)} />
            <p className="text-sm line-through flex-1">{r.title}</p>
            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={()=>del(r.id)}><Trash2 className="h-4 w-4"/></Button>
          </Card>
        ))}
      </div>
    </MobileShell>
  );
}
function safeDate(s){ try { return format(parseISO(s), "MMM d, h:mma"); } catch { return s; } }
