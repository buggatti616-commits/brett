import { useEffect, useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

const FIELDS = [
  ["full_name","Full name"],["email","Email"],["phone","Phone"],["address","Address"],
  ["city","City"],["state","State"],["zip_code","Zip code"],["country","Country"],
  ["dob","Date of birth"],["occupation","Occupation"],["company","Company"],["website","Website"],
];

export default function Profile() {
  const [profile, setProfile] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{ (async()=>{ try { const { data } = await api.get("/profile"); setProfile(data||{}); } finally { setLoading(false);} })(); }, []);

  const save = async () => {
    setSaving(true);
    try { const payload = {}; FIELDS.forEach(([k])=>{ payload[k]=profile[k]||""; }); payload.extra_notes=profile.extra_notes||""; await api.put("/profile", payload); toast.success("Profile saved"); }
    catch(e){ toast.error("Failed to save"); } finally { setSaving(false); }
  };

  if(loading) return <MobileShell title="Profile"><div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-primary"/></div></MobileShell>;

  return (
    <MobileShell title="Profile">
      <p className="text-sm text-muted-foreground mb-4">Auto uses these details to autofill forms and personalize your assistant.</p>
      <Card className="rounded-2xl border-border/70 p-4 space-y-3">
        {FIELDS.map(([key,label])=>(
          <div key={key} className="space-y-1.5"><Label>{label}</Label>
            <Input data-testid={`profile-${key}-input`} value={profile[key]||""} onChange={(e)=>setProfile({...profile,[key]:e.target.value})} className="h-11 rounded-xl"/>
          </div>
        ))}
      </Card>
      <Button onClick={save} disabled={saving} className="w-full h-11 rounded-xl mt-4" data-testid="profile-save-button">{saving?<Loader2 className="h-4 w-4 animate-spin"/>:<><Save className="h-4 w-4 mr-2"/>Save profile</>}</Button>
    </MobileShell>
  );
}
