import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const { login, signup, user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) navigate("/"); }, [user, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "login") await login(email, password);
      else await signup(email, password, name);
      toast.success("Welcome to Auto!");
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const demoLogin = async () => {
    setBusy(true);
    try {
      await login("demo@auto.app", "demo1234");
      toast.success("Signed in as Demo");
      navigate("/");
    } catch (e) {
      toast.error("Demo login failed");
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-dvh mx-auto w-full max-w-[520px] px-5 flex flex-col justify-center relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(1000px_circle_at_20%_-10%,rgba(20,184,166,0.16),transparent_55%),radial-gradient(800px_circle_at_90%_0%,rgba(245,158,11,0.08),transparent_50%)]" />
      <div className="relative">
        <div className="flex flex-col items-start gap-3 mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[0_10px_30px_rgba(15,118,110,0.3)]">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold font-display tracking-tight">Auto</h1>
            <p className="text-sm text-muted-foreground mt-1">Your AI assistant that handles scheduling, emails, bills, budgets & reminders — automatically.</p>
          </div>
        </div>

        <Card className="rounded-2xl border border-border/70 bg-card p-5 shadow-[0_10px_30px_rgba(11,18,32,0.06)]">
          <div className="flex rounded-xl bg-secondary p-1 mb-5">
            <button data-testid="login-tab" onClick={() => setMode("login")} className={`flex-1 rounded-lg py-2 text-sm font-medium ${mode==="login"?"bg-background shadow-sm":"text-muted-foreground"}`}>Log in</button>
            <button data-testid="signup-tab" onClick={() => setMode("signup")} className={`flex-1 rounded-lg py-2 text-sm font-medium ${mode==="signup"?"bg-background shadow-sm":"text-muted-foreground"}`}>Sign up</button>
          </div>
          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <div className="space-y-2">
                <Label>Name</Label>
                <Input data-testid="signup-name-input" className="h-11 rounded-xl" placeholder="Alex Johnson" value={name} onChange={(e)=>setName(e.target.value)} />
              </div>
            )}
            <div className="space-y-2">
              <Label>Email</Label>
              <Input data-testid={mode==="login"?"login-email-input":"signup-email-input"} type="email" required className="h-11 rounded-xl" placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input data-testid={mode==="login"?"login-password-input":"signup-password-input"} type="password" required minLength={6} className="h-11 rounded-xl" placeholder="••••••" value={password} onChange={(e)=>setPassword(e.target.value)} />
            </div>
            <Button data-testid={mode==="login"?"login-submit-button":"signup-submit-button"} type="submit" disabled={busy} className="w-full h-11 rounded-xl">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : (mode==="login"?"Log in":"Create account")}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <button data-testid="demo-login-button" onClick={demoLogin} className="text-sm text-primary font-medium hover:underline">Try the demo account →</button>
          </div>
        </Card>
        <p className="text-xs text-muted-foreground text-center mt-4">No spam. Your data stays private to your account.</p>
      </div>
    </div>
  );
}
