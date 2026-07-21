import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Lock, Loader2, Mail, Phone, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Admin() {
  const [password, setPassword] = useState("");
  const [leads, setLeads] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/admin/leads`, { password });
      setLeads(res.data);
      toast.success(`${res.data.length} lead(s) loaded`);
    } catch (err) {
      toast.error("Invalid password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background px-6 py-14 md:px-12">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/"
          data-testid="admin-back-link"
          className="mb-10 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-white/50 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to site
        </Link>

        <div className="mb-10">
          <div className="text-xs uppercase tracking-[0.3em] text-glow">/ RHP Admin</div>
          <h1 className="mt-3 font-display text-4xl font-black uppercase tracking-tighter text-white md:text-6xl">
            Lead inbox
          </h1>
        </div>

        {leads === null ? (
          <form onSubmit={login} data-testid="admin-login-form" className="max-w-md">
            <label className="mb-2 block text-xs uppercase tracking-[0.3em] text-white/40">
              Password
            </label>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  data-testid="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-lg border border-border bg-card px-4 py-3.5 pl-11 text-white placeholder-white/35 outline-none transition-colors focus:border-glow"
                />
              </div>
              <button
                type="submit"
                data-testid="admin-login-btn"
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 font-display text-sm font-bold uppercase tracking-widest text-background transition-all hover:bg-glow hover:text-white disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enter"}
              </button>
            </div>
          </form>
        ) : (
          <div data-testid="admin-leads-list" className="space-y-4">
            <div className="text-sm text-white/50">{leads.length} submission(s)</div>
            {leads.length === 0 && (
              <div className="rounded-xl border border-border bg-card p-8 text-white/50">
                No leads yet.
              </div>
            )}
            {leads.map((l, i) => (
              <motion.div
                key={l.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                data-testid={`admin-lead-${i}`}
                className="rounded-xl border border-border bg-card p-6 md:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-display text-xl font-bold text-white">{l.name}</div>
                  <div className="text-xs uppercase tracking-widest text-white/40">
                    {new Date(l.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/70">
                  <a href={`mailto:${l.email}`} className="flex items-center gap-2 hover:text-glow">
                    <Mail className="h-4 w-4" /> {l.email}
                  </a>
                  {l.phone && (
                    <span className="flex items-center gap-2">
                      <Phone className="h-4 w-4" /> {l.phone}
                    </span>
                  )}
                </div>
                <p className="mt-4 leading-relaxed text-white/80">{l.message}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
