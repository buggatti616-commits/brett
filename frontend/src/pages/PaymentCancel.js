import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export default function PaymentCancel() {
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh mx-auto w-full max-w-[520px] px-6 flex flex-col items-center justify-center text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-muted-foreground mb-4"><XCircle className="h-9 w-9"/></div>
      <h1 className="text-2xl font-semibold font-display">Checkout canceled</h1>
      <p className="text-sm text-muted-foreground mt-2">No charge was made. You can upgrade anytime.</p>
      <div className="flex gap-2 mt-6">
        <Button variant="secondary" className="rounded-xl" onClick={()=>navigate("/")} data-testid="payment-cancel-home">Back to app</Button>
        <Button className="rounded-xl" onClick={()=>navigate("/pricing")} data-testid="payment-cancel-retry">See plans</Button>
      </div>
    </div>
  );
}
