import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound } from "lucide-react";
import { loginPartnerSpesa } from "@/lib/spesa-partner.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SpesaPartnerLogin({ onSuccess, negozio = false }: { onSuccess: () => void; negozio?: boolean }) {
  const login = useServerFn(loginPartnerSpesa);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(null);
    try {
      const result = await login({ data: { code } });
      if (!result.ok) { setError(result.error); return; }
      setCode(""); onSuccess();
    } catch { setError("Accesso non disponibile. Riprova più tardi."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="mt-8 max-w-md space-y-4 rounded-lg border border-border bg-card p-6">
    <KeyRound className="size-6 text-sage" aria-hidden />
    <h2 className="text-xl font-semibold">{negozio ? "Accesso negozio partner" : "Accesso associazione partner"}</h2>
    <label className="block text-sm font-medium" htmlFor="codice-partner">Codice fornito da Salva Pasti</label>
    <Input id="codice-partner" type="password" autoComplete="current-password" value={code} onChange={(e) => setCode(e.target.value)} required maxLength={100} />
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button type="submit" disabled={busy} className="w-full">{busy ? "Accesso…" : "Accedi"}</Button>
  </form>;
}