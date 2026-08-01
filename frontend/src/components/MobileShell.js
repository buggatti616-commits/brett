import { NavLink, useLocation } from "react-router-dom";
import { Home, Calendar as CalIcon, Sparkles, Wallet, LayoutGrid } from "lucide-react";
import { motion } from "framer-motion";
import { NotificationBell } from "@/components/NotificationBell";

const tabs = [
  { to: "/", label: "Home", icon: Home, testid: "nav-home" },
  { to: "/calendar", label: "Calendar", icon: CalIcon, testid: "nav-calendar" },
  { to: "/assistant", label: "Assistant", icon: Sparkles, testid: "nav-assistant", center: true },
  { to: "/money", label: "Money", icon: Wallet, testid: "nav-money" },
  { to: "/more", label: "More", icon: LayoutGrid, testid: "nav-more" },
];

export function MobileShell({ children, title, right, showTop = true }) {
  const location = useLocation();
  return (
    <div className="mx-auto w-full max-w-[520px] min-h-dvh pb-[92px] relative bg-background">
      {showTop && (
        <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-background/70 border-b border-border/60">
          <div className="h-14 flex items-center justify-between px-4">
            <h1 className="text-lg font-semibold font-display tracking-tight" data-testid="page-title">{title}</h1>
            <div className="flex items-center gap-1">{right}<NotificationBell /></div>
          </div>
        </header>
      )}
      <main className="px-4 sm:px-5 py-4">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-background/90 backdrop-blur border-t border-border/60" data-testid="bottom-nav">
        <div className="mx-auto max-w-[520px] px-3 py-2 grid grid-cols-5 gap-1">
          {tabs.map((t) => {
            const active = t.to === "/" ? location.pathname === "/" : location.pathname.startsWith(t.to);
            const Icon = t.icon;
            if (t.center) {
              return (
                <NavLink key={t.to} to={t.to} data-testid={t.testid} className="flex items-center justify-center">
                  <motion.div whileTap={{ scale: 0.94 }} className={`-mt-7 flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-[0_14px_40px_rgba(15,118,110,0.35)] ${active ? "ring-2 ring-primary/40" : ""}`}>
                    <Icon className="h-6 w-6" />
                  </motion.div>
                </NavLink>
              );
            }
            return (
              <NavLink key={t.to} to={t.to} data-testid={t.testid}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-medium ${active ? "text-primary" : "text-muted-foreground"}`}>
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} />
                <span>{t.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
