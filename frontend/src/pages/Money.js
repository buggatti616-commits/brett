import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import api from "@/lib/api";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerFooter } from "@/components/ui/drawer";
import { Plus, Trash2, Loader2, Sparkles, X } from "lucide-react";
import { format, parseISO, differenceInCalendarDays } from "date-fns";
import { toast } from "sonner";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";

const money = (n) => `$${Number(n||0).toLocaleString(undefined,{maximumFractionDigits:2})}`;
const COLORS = ["hsl(174 74% 26%)","hsl(199 89% 38%)","hsl(43 96% 56%)","hsl(160 84% 39%)","hsl(222 47% 30%)","hsl(280 40% 50%)"];

export default function Money() {
  return (
    <MobileShell title="Money">
      <Tabs defaultValue="bills">
        <TabsList className="grid grid-cols-2 rounded-2xl bg-secondary p-1 mb-4 w-full">
          <TabsTrigger value="bills" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm" data-testid="money-bills-tab">Bills</TabsTrigger>
          <TabsTrigger value="budget" className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm" data-testid="money-budget-tab">Budget</TabsTrigger>
        </TabsList>
        <TabsContent value="bills"><Bills /></TabsContent>
        <TabsContent value="budget"><Budget /></TabsContent>
      </Tabs>
    </MobileShell>
  );
}

function Bills() {
  const [bills, setBills] = useState([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name:"", amount:"", due_date:"", category:"General", recurring:false });

  const load = async () => { const { data } = await api.get("/bills"); setBills(data); };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if(!form.name || !form.amount || !form.due_date){ toast.error("Fill name, amount and due date"); return; }
    setSaving(true);
    try {
      await api.post("/bills", { ...form, amount: parseFloat(form.amount) });
      toast.success("Bill added"); setOpen(false); setForm({ name:"", amount:"", due_date:"", category:"General", recurring:false }); load();
    } catch(e){ toast.error("Failed"); } finally { setSaving(false); }
  };
  const togglePaid = async (b) => { await api.put(`/bills/${b.id}`, { paid: !b.paid }); load(); };
  const del = async (id) => { await api.delete(`/bills/${id}`); load(); toast.success("Deleted"); };

  const totalUnpaid = bills.filter(b=>!b.paid).reduce((s,b)=>s+Number(b.amount||0),0);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div><p className="text-2xl font-semibold tabular-nums">{money(totalUnpaid)}</p><p className="text-xs text-muted-foreground">unpaid across {bills.filter(b=>!b.paid).length} bills</p></div>
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger asChild><Button size="sm" className="rounded-xl" data-testid="bills-add-bill-button"><Plus className="h-4 w-4 mr-1"/>Add bill</Button></DrawerTrigger>
          <DrawerContent className="rounded-t-3xl">
            <DrawerHeader><DrawerTitle>Add bill</DrawerTitle></DrawerHeader>
            <div className="px-4 space-y-4">
              <div className="space-y-2"><Label>Name</Label><Input data-testid="bill-name-input" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} placeholder="Rent" className="h-11 rounded-xl"/></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Amount</Label><Input data-testid="bill-amount-input" type="number" value={form.amount} onChange={(e)=>setForm({...form,amount:e.target.value})} placeholder="1500" className="h-11 rounded-xl"/></div>
                <div className="space-y-2"><Label>Due date</Label><Input data-testid="bill-due-input" type="date" value={form.due_date} onChange={(e)=>setForm({...form,due_date:e.target.value})} className="h-11 rounded-xl"/></div>
              </div>
              <div className="space-y-2"><Label>Category</Label><Input data-testid="bill-category-input" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} className="h-11 rounded-xl"/></div>
              <div className="flex items-center justify-between rounded-xl bg-secondary/60 px-4 py-3"><Label>Recurring monthly</Label><Switch checked={form.recurring} onCheckedChange={(v)=>setForm({...form,recurring:v})} data-testid="bill-recurring-switch"/></div>
            </div>
            <DrawerFooter><Button onClick={save} disabled={saving} className="w-full h-11 rounded-xl" data-testid="bill-save-button">{saving?<Loader2 className="h-4 w-4 animate-spin"/>:"Save bill"}</Button></DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>

      <div className="space-y-2" data-testid="bills-list">
        {bills.length===0 ? (
          <Card className="rounded-2xl border-dashed p-6 text-center"><p className="text-sm text-muted-foreground">No bills yet. Add your first bill to start tracking.</p></Card>
        ) : bills.map((b)=>{
          const days = safeDays(b.due_date);
          const status = b.paid ? "paid" : (days!==null && days<0 ? "overdue" : (days!==null && days<=5 ? "due" : "ok"));
          return (
            <Card key={b.id} className={`rounded-2xl border-border/70 p-4 ${status==="overdue"?"bg-destructive/5 border-destructive/30":""}`} data-testid="bill-card">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2"><p className={`font-medium ${b.paid?"line-through text-muted-foreground":""}`}>{b.name}</p>{b.recurring && <Badge variant="outline" className="text-[10px]">monthly</Badge>}</div>
                  <p className="text-xs text-muted-foreground mt-0.5">{b.category} · {safeDate(b.due_date)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold tabular-nums">{money(b.amount)}</p>
                  {status==="overdue" && <Badge className="text-[10px] bg-destructive/10 text-destructive border-destructive/30">Overdue</Badge>}
                  {status==="due" && <Badge className="text-[10px] bg-[hsl(43_96%_56%/0.16)] text-[hsl(30_80%_30%)] border-[hsl(43_96%_56%/0.3)]">Due soon</Badge>}
                  {status==="paid" && <Badge className="text-[10px] bg-[hsl(160_84%_39%/0.14)] text-[hsl(160_84%_25%)] border-[hsl(160_84%_39%/0.3)]">Paid</Badge>}
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/60">
                <div className="flex items-center gap-2"><Switch checked={!!b.paid} onCheckedChange={()=>togglePaid(b)} data-testid="bill-mark-paid-button"/><span className="text-xs text-muted-foreground">{b.paid?"Paid":"Mark paid"}</span></div>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={()=>del(b.id)} data-testid="bill-delete-button"><Trash2 className="h-4 w-4"/></Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Budget() {
  const [income, setIncome] = useState("");
  const [fixed, setFixed] = useState([{ name:"Rent", amount:"" }]);
  const [variable, setVariable] = useState([{ name:"Groceries", amount:"" }]);
  const [goal, setGoal] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { (async()=>{ const { data } = await api.get("/budget"); if(data?.result){ setResult(data.result); if(data.inputs){ setIncome(String(data.inputs.income||"")); if(data.inputs.fixed_bills?.length) setFixed(data.inputs.fixed_bills.map(i=>({name:i.name,amount:String(i.amount)}))); if(data.inputs.variable_expenses?.length) setVariable(data.inputs.variable_expenses.map(i=>({name:i.name,amount:String(i.amount)}))); } } })(); }, []);

  const generate = async () => {
    if(!income){ toast.error("Enter your monthly income"); return; }
    setLoading(true);
    try {
      const payload = {
        income: parseFloat(income), currency: "USD", goal,
        fixed_bills: fixed.filter(f=>f.name&&f.amount).map(f=>({name:f.name, amount:parseFloat(f.amount)})),
        variable_expenses: variable.filter(f=>f.name&&f.amount).map(f=>({name:f.name, amount:parseFloat(f.amount)})),
      };
      const { data } = await api.post("/ai/budget-suggest", payload);
      setResult(data); toast.success("AI budget generated");
    } catch(e){ toast.error("Couldn't generate budget"); } finally { setLoading(false); }
  };

  const chartData = result?.categories?.map((c)=>({ name: c.name, value: Number(c.allocated||0) })) || [];

  return (
    <div className="space-y-4">
      <Card className="rounded-2xl border-border/70 p-4 space-y-3">
        <div className="space-y-2"><Label>Monthly income</Label><Input data-testid="budget-income-input" type="number" value={income} onChange={(e)=>setIncome(e.target.value)} placeholder="5000" className="h-11 rounded-xl"/></div>
        <ItemEditor label="Fixed bills" items={fixed} setItems={setFixed} testid="fixed" />
        <ItemEditor label="Variable expenses" items={variable} setItems={setVariable} testid="variable" />
        <div className="space-y-2"><Label>Goal (optional)</Label><Input data-testid="budget-goal-input" value={goal} onChange={(e)=>setGoal(e.target.value)} placeholder="Save for a vacation" className="h-11 rounded-xl"/></div>
        <Button onClick={generate} disabled={loading} className="w-full h-11 rounded-xl" data-testid="budget-generate-ai-button">{loading?<><Loader2 className="h-4 w-4 animate-spin mr-2"/>Generating...</>:<><Sparkles className="h-4 w-4 mr-2"/>Generate AI budget</>}</Button>
      </Card>

      {result && (
        <Card className="rounded-2xl border-border/70 p-4" data-testid="budget-result">
          <div className="grid grid-cols-3 gap-2 mb-4">
            <Stat label="Income" value={money(result.monthly_income)} />
            <Stat label="Savings" value={money(result.recommended_savings)} />
            <Stat label="Leftover" value={money(result.leftover)} />
          </div>
          {chartData.length>0 && (
            <div className="h-[220px]" data-testid="budget-donut-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {chartData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="space-y-1.5 mt-2" data-testid="budget-allocations-list">
            {result.categories?.map((c,i)=>(
              <div key={i} className="flex items-center justify-between text-sm py-1">
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{background:COLORS[i%COLORS.length]}}/>{c.name}</span>
                <span className="tabular-nums font-medium">{money(c.allocated)}</span>
              </div>
            ))}
          </div>
          {result.tips?.length>0 && (
            <div className="mt-4 rounded-xl bg-accent/40 p-3">
              <p className="text-xs font-semibold text-primary mb-1">Tips</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-foreground">{result.tips.map((t,i)=><li key={i}>{t}</li>)}</ul>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function ItemEditor({ label, items, setItems, testid }) {
  const update = (i,k,v)=>{ const c=[...items]; c[i]={...c[i],[k]:v}; setItems(c); };
  const add = ()=> setItems([...items,{name:"",amount:""}]);
  const remove = (i)=> setItems(items.filter((_,idx)=>idx!==i));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between"><Label>{label}</Label><button onClick={add} className="text-xs text-primary font-medium flex items-center gap-1" data-testid={`budget-add-${testid}`}><Plus className="h-3 w-3"/>Add</button></div>
      {items.map((it,i)=>(
        <div key={i} className="flex gap-2">
          <Input value={it.name} onChange={(e)=>update(i,"name",e.target.value)} placeholder="Name" className="h-10 rounded-xl flex-1"/>
          <Input value={it.amount} onChange={(e)=>update(i,"amount",e.target.value)} type="number" placeholder="$" className="h-10 rounded-xl w-24"/>
          <Button size="icon" variant="ghost" className="h-10 w-9 text-muted-foreground" onClick={()=>remove(i)}><X className="h-4 w-4"/></Button>
        </div>
      ))}
    </div>
  );
}

function Stat({ label, value }){ return (<div className="rounded-xl bg-secondary/60 p-2.5 text-center"><p className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</p><p className="text-sm font-semibold tabular-nums">{value}</p></div>); }
function safeDate(s){ try { return format(parseISO(s), "MMM d, yyyy"); } catch { return s; } }
function safeDays(s){ try { return differenceInCalendarDays(parseISO(s), new Date()); } catch { return null; } }
