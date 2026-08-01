import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import api from "@/lib/api";

export function NotificationBell() {
  const [unread, setUnread] = useState(0);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    try { const { data } = await api.get("/notifications"); setUnread(data.unread || 0); } catch (e) {}
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 45000);
    return () => clearInterval(t);
  }, [load]);

  return (
    <button data-testid="notification-bell" onClick={() => navigate("/notifications")}
      className="relative flex h-9 w-9 items-center justify-center rounded-xl hover:bg-accent/60" aria-label="Notifications">
      <Bell className="h-5 w-5" />
      {unread > 0 && (
        <span data-testid="notification-unread-badge" className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </button>
  );
}
