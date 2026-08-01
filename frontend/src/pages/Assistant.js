import { useEffect, useRef, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import api, { streamPost } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Send, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

const SUGGESTIONS = [
  "Draft an email asking for a deadline extension",
  "Help me plan my week",
  "How should I split a $4000 monthly budget?",
  "Remind me to pay rent every 1st",
];

export default function Assistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    (async () => {
      try { const { data } = await api.get("/agent-chat"); setMessages(data); }
      finally { setLoading(false); }
    })();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || streaming) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: msg, id: `u-${Date.now()}` }, { role: "assistant", content: "", id: `a-${Date.now()}`, streaming: true }]);
    setStreaming(true);
    let acc = "";
    await streamPost("/agent-chat/stream", { message: msg },
      (delta) => { acc += delta; setMessages((m) => { const c=[...m]; c[c.length-1] = { ...c[c.length-1], content: acc }; return c; }); },
      () => { setStreaming(false); setMessages((m) => { const c=[...m]; if(c.length) c[c.length-1] = { ...c[c.length-1], streaming:false }; return c; }); },
      (err) => { setStreaming(false); toast.error(err); }
    );
  };

  const clearChat = async () => {
    await api.delete("/agent-chat");
    setMessages([]);
    toast.success("Chat cleared");
  };

  return (
    <MobileShell title="Assistant" right={messages.length ? <Button size="icon" variant="ghost" className="h-9 w-9" onClick={clearChat} data-testid="assistant-clear-button"><Trash2 className="h-4 w-4"/></Button> : null}>
      <div ref={scrollRef} className="scrollbar-thin overflow-y-auto" style={{ height: "calc(100dvh - 210px)" }} data-testid="assistant-chat-thread">
        {loading ? (
          <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-primary"/></div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center text-center py-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground mb-3"><Sparkles className="h-7 w-7"/></div>
            <h3 className="text-lg font-semibold font-display">Hi, I'm Auto</h3>
            <p className="text-sm text-muted-foreground max-w-[280px] mt-1">Ask me to draft emails, plan your schedule, build a budget, or set reminders.</p>
          </div>
        ) : (
          <div className="space-y-3 pb-2">
            {messages.map((m) => (
              <div key={m.id || m.created_at} className={`flex ${m.role==="user"?"justify-end":"justify-start"}`}>
                <div className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${m.role==="user"?"bg-primary text-primary-foreground rounded-2xl rounded-br-md":"bg-card border border-border/70 rounded-2xl rounded-bl-md"}`}>
                  {renderRich(m.content)}
                  {m.streaming && <span className="caret" />}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {messages.length === 0 && !loading && (
        <div className="flex gap-2 overflow-x-auto hide-scrollbar py-3" data-testid="assistant-suggested-prompts">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={()=>send(s)} className="shrink-0 rounded-full border border-border/70 bg-card px-3 py-1.5 text-xs text-foreground hover:bg-accent/50">{s}</button>
          ))}
        </div>
      )}

      <div className="fixed bottom-[92px] left-0 right-0 z-30">
        <div className="mx-auto max-w-[520px] px-4">
          <div className="flex items-end gap-2 rounded-2xl border border-border/70 bg-card p-2 shadow-[0_10px_30px_rgba(11,18,32,0.08)]">
            <Textarea data-testid="assistant-prompt-input" value={input} onChange={(e)=>setInput(e.target.value)}
              onKeyDown={(e)=>{ if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); send(); } }}
              placeholder="Message Auto..." className="min-h-[44px] max-h-[120px] border-0 focus-visible:ring-0 resize-none bg-transparent" />
            <Button size="icon" className="h-11 w-11 rounded-xl shrink-0" data-testid="assistant-send-button" onClick={()=>send()} disabled={streaming || !input.trim()}>
              {streaming ? <Loader2 className="h-4 w-4 animate-spin"/> : <Send className="h-4 w-4"/>}
            </Button>
          </div>
        </div>
      </div>
    </MobileShell>
  );
}

// Lightweight markdown: **bold** -> <strong>
function renderRich(text) {
  if (!text) return null;
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**")
      ? <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong>
      : <span key={i}>{p}</span>
  );
}
