import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Loader2, XCircle, Sparkles } from "lucide-react";

const MAX_POLLS = 8;

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loadUser } = useAuth();
  const [state, setState] = useState("checking"); // checking | success | pending | error
  const pollsRef = useRef(0);

  useEffect(() => {
    const sessionId = params.get("session_id");
    if (!sessionId) { setState("error"); return; }
    let cancelled = false;
    const poll = async () => {
      try {
        const { data } = await api.get(`/payments/status/${sessionId}`);
        if (cancelled) return;
        if (data.payment_status === "paid") {
          setState("success");
          if (loadUser) await loadUser();
          return;
        }
        if (["failed", "expired"].includes(data.payment_status)) { setState("error"); return; }
        pollsRef.current += 1;
        if (pollsRef.current >= MAX_POLLS) { setState("pending"); return; }
        setTimeout(poll, 2000);
      } catch (e) {
        pollsRef.current += 1;
        if (pollsRef.current >= MAX_POLLS) { setState("error"); return; }
        setTimeout(poll, 2000);
      }
    };
    poll();
    return () => { cancelled = true; };
  }, [params, loadUser]);

  return (
    <div className="min-h-dvh mx-auto w-full max-w-[520px] px-6 flex flex-col items-center justify-center text-center">
      {state === "checking" && (<><Loader2 className="h-10 w-10 animate-spin text-primary mb-4"/><h1 className="text-xl font-semibold font-display">Confirming your payment…</h1><p className="text-sm text-muted-foreground mt-1">Hang tight, this takes a few seconds.</p></>)}
      {state === "success" && (
        <Card className="rounded-3xl border-primary/30 p-8 w-full" data-testid="payment-success-card">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto mb-4"><CheckCircle2 className="h-9 w-9"/></div>
          <h1 className="text-2xl font-semibold font-display">You're all set!</h1>
          <p className="text-sm text-muted-foreground mt-2">Full Automation Mode is now active. Smart notifications and premium AI features are unlocked.</p>
          <Button className="w-full h-11 rounded-xl mt-6" onClick={()=>navigate("/")} data-testid="payment-success-continue"><Sparkles className="h-4 w-4 mr-2"/>Go to dashboard</Button>
        </Card>
      )}
      {state === "pending" && (<><Loader2 className="h-10 w-10 animate-spin text-primary mb-4"/><h1 className="text-xl font-semibold font-display">Payment processing</h1><p className="text-sm text-muted-foreground mt-1 max-w-[300px]">Your payment is being processed. Your plan will unlock shortly.</p><Button variant="secondary" className="rounded-xl mt-6" onClick={()=>navigate("/")}>Back to app</Button></>)}
      {state === "error" && (<><XCircle className="h-10 w-10 text-destructive mb-4"/><h1 className="text-xl font-semibold font-display">Something went wrong</h1><p className="text-sm text-muted-foreground mt-1">We couldn't confirm your payment.</p><Button variant="secondary" className="rounded-xl mt-6" onClick={()=>navigate("/pricing")}>Try again</Button></>)}
    </div>
  );
}
