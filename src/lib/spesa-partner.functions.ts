import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { dashboardSchema, redemptionSchema } from "./spesa-schemas";

export const loginPartnerSpesa = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ code: z.string().trim().min(1).max(100) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin, COOKIE, checkOrigin, noStore } = await import("./spesa-partner.server");
    const { getRequest, setCookie } = await import("@tanstack/react-start/server");
    checkOrigin(); noStore();
    const request = getRequest();
    // Rate limiting is persisted in the database, never in worker memory.
    const key = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? "unknown";
    const { data: result, error } = await supabaseAdmin.rpc("login_partner_spesa", { p_code: data.code.toLowerCase(), p_key: key });
    if (error) return { ok: false, error: "Accesso temporaneamente non disponibile. Riprova più tardi." };
    const parsed = z.object({ ok: z.boolean(), token: z.string().optional(), limited: z.boolean().optional() }).parse(result);
    if (!parsed.ok || !parsed.token) return { ok: false, error: parsed.limited ? "Troppi tentativi: riprova tra 15 minuti." : "Codice non valido o disattivato." };
    setCookie(COOKIE, parsed.token, { httpOnly: true, secure: new URL(request.url).protocol === "https:", sameSite: "lax", path: "/", maxAge: 8 * 60 * 60 });
    return { ok: true, error: null };
  });

export const getPartnerSpesaDashboard = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ page: z.number().int().min(0).max(10000).default(0) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin, sessionToken } = await import("./spesa-partner.server");
    const token = sessionToken();
    if (!token) return { dashboard: null, error: null };
    const { data: result, error } = await supabaseAdmin.rpc("partner_spesa_dashboard", { p_token: token, p_page: data.page });
    if (error) return { dashboard: null, error: "Accesso scaduto o non autorizzato: inserisci il codice dell’associazione." };
    return { dashboard: dashboardSchema.parse(result), error: null };
  });

export const assignSpesaCredit = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ creditId: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin, requirePartnerToken, checkOrigin } = await import("./spesa-partner.server");
    checkOrigin();
    const token = await requirePartnerToken();
    const { error } = await supabaseAdmin.rpc("assign_spesa_credit", { p_token: token, p_credit_id: data.creditId });
    if (error) throw new Error("Il credito non è più disponibile o non appartiene alla tua città.");
    return { ok: true };
  });

export const logoutPartnerSpesa = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin, sessionToken, COOKIE, checkOrigin } = await import("./spesa-partner.server");
  const { deleteCookie } = await import("@tanstack/react-start/server");
  checkOrigin();
  const token = sessionToken();
  if (token) {
    const { error } = await supabaseAdmin.rpc("logout_partner_spesa", { p_token: token });
    if (error) throw new Error("Impossibile uscire: riprova.");
  }
  deleteCookie(COOKIE, { path: "/" });
  return { ok: true };
});

export const redeemSpesaCredit = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ qr: z.string().regex(/^[a-f0-9]{64}$/), confirm: z.boolean() }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin, requirePartnerToken, checkOrigin } = await import("./spesa-partner.server");
    checkOrigin();
    const token = await requirePartnerToken();
    const { data: result, error } = await supabaseAdmin.rpc("redeem_spesa_credit", { p_token: token, p_qr: data.qr, p_confirm: data.confirm });
    if (error) throw new Error("Credito non valido, scaduto o già utilizzato. Serve il codice di un negozio partner della stessa città.");
    return redemptionSchema.parse(result);
  });