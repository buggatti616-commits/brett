import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Copy, Loader2, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function FormAutofill() {
  const [questions, setQuestions] = useState("");
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(()=>{ (async()=>{ const { data } = await api.get("/profile"); setProfile(data); })(); }, []);

  const generate = async () => {
    const qs = questions.split("\n").map(q=>q.trim()).filter(Boolean);
    if(qs.length===0){ toast.error("Add form questions, one per line"); return; }
    setLoading(true);
    try { const { data } = await api.post("/ai/form-autofill", { questions: qs }); setAnswers(data.answers||[]); toast.success("Answers ready"); }
    catch(e){ toast.error("Couldn't autofill"); } finally { setLoading(false); }
  };

  const copyAll = async () => { await navigator.clipboard.writeText(answers.map(a=>`${a.question}: ${a.answer}`).join("\n")); toast.success("Copied all answers"); };

  const hasProfile = profile && (profile.full_name || profile.email || profile.phone);

  return (
    <MobileShell title="Form Autofill">
      <Card className="rounded-2xl border-border/70 p-4 mb-4 flex items-center justify-between" data-testid="autofill-profile-form">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary"><User className="h-5 w-5"/></div>
          <div><p className="text-sm font-medium">Your profile</p><p className="text-xs text-muted-foreground">{hasProfile? "Used to fill forms" : "Add details to autofill"}</p></div>
        </div>
        <Button size="sm" variant="secondary" className="rounded-xl" onClick={()=>navigate("/profile")} data-testid="autofill-edit-profile-button">Edit</Button>
      </Card>

      <Card className="rounded-2xl border-border/70 p-4 space-y-3">
        <div className="space-y-2"><Label>Paste form questions (one per line)</Label>
          <Textarea data-testid="autofill-questions-input" value={questions} onChange={(e)=>setQuestions(e.target.value)} placeholder={"Full name?\nEmail address?\nPhone number?\nHome address?"} className="min-h-[120px] rounded-xl"/>
        </div>
        <Button onClick={generate} disabled={loading} className="w-full h-11 rounded-xl" data-testid="autofill-generate-button">{loading?<><Loader2 className="h-4 w-4 animate-spin mr-2"/>Filling...</>:<><Sparkles className="h-4 w-4 mr-2"/>Autofill answers</>}</Button>
      </Card>

      {answers.length>0 && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2"><h3 className="text-sm font-semibold">Answers</h3><Button size="sm" variant="ghost" className="rounded-xl" onClick={copyAll}><Copy className="h-4 w-4 mr-1"/>Copy all</Button></div>
          <div className="space-y-2" data-testid="autofill-answers-table">
            {answers.map((a,i)=>(
              <Card key={i} className="rounded-2xl border-border/70 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">{a.question}</p>
                    <p className="text-sm font-medium mt-0.5">{a.answer || <span className="text-muted-foreground italic">No data in profile</span>}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="outline" className="text-[10px]">{Math.round((a.confidence||0)*100)}%</Badge>
                    {a.answer && <Button size="icon" variant="ghost" className="h-8 w-8" onClick={()=>{ navigator.clipboard.writeText(a.answer); toast.success("Copied"); }}><Copy className="h-4 w-4"/></Button>}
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
