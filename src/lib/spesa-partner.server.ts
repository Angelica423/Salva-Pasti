import { getCookie, getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const COOKIE = "spesa_partner_session";
export function noStore() { setResponseHeader("Cache-Control", "no-store"); }
export function checkOrigin() {
  const request = getRequest();
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) throw new Error("Richiesta non consentita.");
}
export function sessionToken() {
  noStore();
  const token = getCookie(COOKIE);
  return token && /^[a-f0-9]{64}$/.test(token) ? token : null;
}
export async function requirePartnerToken() {
  const token = sessionToken();
  if (!token) throw new Error("Inserisci il codice d’accesso fornito da Salva Pasti.");
  // Identity is checked by every database operation, including account revocation.
  const { error } = await supabaseAdmin.rpc("partner_spesa_identity", { p_token: token });
  if (error) throw new Error("Accesso scaduto: inserisci nuovamente il codice.");
  return token;
}
export { supabaseAdmin };