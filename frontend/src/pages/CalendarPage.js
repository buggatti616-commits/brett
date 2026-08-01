import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import api from "@/lib/api";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerFooter } from "@/components/ui/drawer";
import { Plus, Sparkles, Loader2, Trash2, MapPin, Clock } from "lucide-react";
import { format, parseISO, isSameDay } from "date-fns";
import { toast } from "sonner";

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [selected, setSelected] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [aiText, setAiText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [form, setForm] = useState({ title: "", start: "", end: "", location: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => { const { data } = await api.get("/events"); setEvents(data); };
  useEffect(() => { load(); }, []);

  const dayEvents = events.filter((e) => { try { return isSameDay(parseISO(e.start), selected); } catch { return false; } });

  const parseAI = async () => {
    if (!aiText.trim()) return;
    setParsing(true);
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const { data } = await api.post("/ai/parse-event", { text: aiText, tz });
      setForm({
        title: data.title || "",
        start: toLocalInput(data.start),
        end: toLocalInput(data.end),
        location: data.location || "",
      });
      toast.success("Parsed! Review and save.");
    } catch (e) {
      toast.error("Couldn't parse that. Try adding a date & time.");
    } finally { setParsing(false); }
  };

  const save = async () => {
    if (!form.title || !form.start) { toast.error("Title and start time required"); return; }
    setSaving(true);
    try {
      await api.post("/events", {
        title: form.title,
        start: new Date(form.start).toISOString(),
        end: form.end ? new Date(form.end).toISOString() : null,
        location: form.location || null,
        attendees: [],
      });
      toast.success("Event added");
      setOpen(false); setAiText(""); setForm({ title:"", start:"", end:"", location:"" });
      load();
    } catch (e) { toast.error("Failed to save"); } finally { setSaving(false); }
  };

  const del = async (id) => { await api.delete(`/events/${id}`); load(); toast.success("Deleted"); };

  const eventDays = events.map(e => { try { return parseISO(e.start); } catch { return null; } }).filter(Boolean);

  return (
    <MobileShell title="Calendar" right={
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button size="sm" className="rounded-xl" data-testid="calendar-add-event-button"><Plus className="h-4 w-4 mr-1"/>Add</Button>
        </DrawerTrigger>
        <DrawerContent className="rounded-t-3xl">
          <DrawerHeader><DrawerTitle>Add event</DrawerTitle></DrawerHeader>
          <div className="px-4 space-y-4 pb-2">
            <div className="rounded-2xl border border-primary/30 bg-accent/40 p-3 space-y-2">
              <Label className="flex items-center gap-1 text-primary"><Sparkles className="h-3.5 w-3.5"/> Add with AI</Label>
              <div className="flex gap-2">
                <Input data-testid="calendar-ai-add-input" value={aiText} onChange={(e)=>setAiText(e.target.value)} placeholder="e.g. Dinner Friday 7pm at Luca" className="h-11 rounded-xl bg-background" />
                <Button onClick={parseAI} disabled={parsing} className="rounded-xl shrink-0" data-testid="calendar-ai-parse-button">{parsing?<Loader2 className="h-4 w-4 animate-spin"/>:"Parse"}</Button>
              </div>
            </div>
            <div className="space-y-2"><Label>Title</Label><Input data-testid="event-title-input" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} className="h-11 rounded-xl"/></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>Start</Label><Input type="datetime-local" data-testid="event-start-input" value={form.start} onChange={(e)=>setForm({...form,start:e.target.value})} className="h-11 rounded-xl"/></div>
              <div className="space-y-2"><Label>End</Label><Input type="datetime-local" data-testid="event-end-input" value={form.end} onChange={(e)=>setForm({...form,end:e.target.value})} className="h-11 rounded-xl"/></div>
            </div>
            <div className="space-y-2"><Label>Location</Label><Input data-testid="event-location-input" value={form.location} onChange={(e)=>setForm({...form,location:e.target.value})} className="h-11 rounded-xl"/></div>
          </div>
          <DrawerFooter>
            <Button onClick={save} disabled={saving} className="w-full h-11 rounded-xl" data-testid="calendar-save-event-button">{saving?<Loader2 className="h-4 w-4 animate-spin"/>:"Save event"}</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    }>
      <Card className="rounded-2xl border-border/70 p-2 mb-4 flex justify-center">
        <Calendar mode="single" selected={selected} onSelect={(d)=>d&&setSelected(d)} modifiers={{ hasEvent: eventDays }}
          modifiersClassNames={{ hasEvent: "relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:h-1 after:w-1 after:rounded-full after:bg-primary" }} />
      </Card>

      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">{format(selected, "EEEE, MMM d")}</h3>
        <span className="text-xs text-muted-foreground">{dayEvents.length} event{dayEvents.length!==1?"s":""}</span>
      </div>

      <div className="space-y-2" data-testid="calendar-agenda-list">
        {dayEvents.length === 0 ? (
          <Card className="rounded-2xl border-dashed border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">No events this day.</p>
            <button onClick={()=>setOpen(true)} className="text-sm text-primary font-medium mt-1">Add one with AI →</button>
          </Card>
        ) : dayEvents.map((e) => (
          <Card key={e.id} className="rounded-2xl border-border/70 p-4" data-testid="event-card">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="font-medium">{e.title}</p>
                <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3"/>{safeTime(e.start)}{e.end?` – ${safeTime(e.end)}`:""}</span>
                  {e.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3"/>{e.location}</span>}
                </div>
              </div>
              <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={()=>del(e.id)} data-testid="event-delete-button"><Trash2 className="h-4 w-4"/></Button>
            </div>
          </Card>
        ))}
      </div>
    </MobileShell>
  );
}

function toLocalInput(iso){ if(!iso) return ""; try { const d=new Date(iso); const off=d.getTimezoneOffset(); const local=new Date(d.getTime()-off*60000); return local.toISOString().slice(0,16);} catch { return ""; } }
function safeTime(s){ try { return format(parseISO(s), "h:mma"); } catch { return ""; } }
