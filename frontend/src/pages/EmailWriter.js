import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import api, { streamPost } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Copy, Save, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function EmailWriter() {
  const [prompt, setPrompt] = useState("");
  const [tone, setTone] = useState("professional");
  const [length, setLength] = useState("medium");
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [history, setHistory] = useState([]);

  const load = async () => { const { data } = await api.get("/email-drafts"); setHistory(data); };
  useEffect(()=>{ load(); }, []);

  const generate = async () => {
    if(!prompt.trim()){ toast.error("Describe the email you want"); return; }
    setDraft(""); setStreaming(true);
    let acc = "";
    await streamPost("/ai/email-draft/stream", { prompt, tone, length },
      (d)=>{ acc+=d; setDraft(acc); },
      ()=>{ setStreaming(false); },
      (e)=>{ setStreaming(false); toast.error(e); }
    );
  };

  const copy = async () => { await navigator.clipboard.writeText(draft); toast.success("Copied to clipboard"); };
  const save = async () => {
    if(!draft) return;
    const subject = (draft.match(/Subject:\s*(.*)/i)||[])[1] || "";
    await api.post("/email-drafts", { prompt, tone, length, content: draft, subject });
    toast.success("Draft saved"); load();
  };
  const del = async (id) => { await api.delete(`/email-drafts/${id}`); load(); };

  return (
    <MobileShell title="Email Writer">
      <Card className="rounded-2xl border-border/70 p-4 space-y-3">
        <div className="space-y-2"><Label>What should the email say?</Label>
          <Textarea data-testid="email-writer-prompt-input" value={prompt} onChange={(e)=>setPrompt(e.target.value)} placeholder="Ask my landlord to fix the heater, mention it's been cold for 3 days" className="min-h-[90px] rounded-xl"/>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2"><Label>Tone</Label>
            <Select value={tone} onValueChange={setTone}><SelectTrigger className="h-11 rounded-xl" data-testid="email-writer-tone-select"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="professional">Professional</SelectItem><SelectItem value="friendly">Friendly</SelectItem><SelectItem value="formal">Formal</SelectItem><SelectItem value="casual">Casual</SelectItem><SelectItem value="persuasive">Persuasive</SelectItem><SelectItem value="apologetic">Apologetic</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>Length</Label>
            <Select value={length} onValueChange={setLength}><SelectTrigger className="h-11 rounded-xl" data-testid="email-writer-length-select"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="short">Short</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="long">Long</SelectItem>
            </SelectContent></Select>
          </div>
        </div>
        <Button onClick={generate} disabled={streaming} className="w-full h-11 rounded-xl" data-testid="email-writer-generate-button">{streaming?<><Loader2 className="h-4 w-4 animate-spin mr-2"/>Writing...</>:<><Sparkles className="h-4 w-4 mr-2"/>Generate email</>}</Button>
      </Card>

      {(draft || streaming) && (
        <Card className="rounded-2xl border-border/70 p-4 mt-4">
          <div className="whitespace-pre-wrap text-sm leading-relaxed" data-testid="email-writer-draft-output">{draft}{streaming && <span className="caret"/>}</div>
          {!streaming && draft && (
            <div className="flex gap-2 mt-4 pt-3 border-t border-border/60">
              <Button variant="secondary" className="flex-1 rounded-xl" onClick={copy} data-testid="email-writer-copy-button"><Copy className="h-4 w-4 mr-2"/>Copy</Button>
              <Button className="flex-1 rounded-xl" onClick={save} data-testid="email-writer-save-button"><Save className="h-4 w-4 mr-2"/>Save</Button>
            </div>
          )}
        </Card>
      )}

      {history.length>0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold mb-2">Draft history</h3>
          <div className="space-y-2" data-testid="email-writer-history-list">
            {history.map((h)=>(
              <Card key={h.id} className="rounded-2xl border-border/70 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{h.subject || h.prompt}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{h.content}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={()=>{ navigator.clipboard.writeText(h.content); toast.success("Copied"); }}><Copy className="h-4 w-4"/></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={()=>del(h.id)}><Trash2 className="h-4 w-4"/></Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </MobileShell>
  );
}
