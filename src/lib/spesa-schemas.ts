import { z } from "zod";

export const creditSchema = z.object({
  id: z.string().uuid(), importo_centesimi: z.number().int(),
  created_at: z.string().optional(), codice_qr: z.string().optional(),
  assegnato_at: z.string().nullable().optional(), scade_at: z.string().nullable().optional(),
  utilizzato_at: z.string().nullable().optional(), stato: z.enum(["disponibile", "assegnato", "utilizzato", "scaduto"]).optional(),
});
export const dashboardSchema = z.object({
  partner: z.object({ nome: z.string(), citta: z.string() }),
  disponibili: z.array(creditSchema), storico: z.array(creditSchema),
  conteggi: z.object({ disponibili: z.number(), assegnati: z.number(), utilizzati: z.number(), storico: z.number() }),
});
export type SpesaCredit = z.infer<typeof creditSchema>;
export const redemptionSchema = z.object({
  importo_centesimi: z.number(), stato: z.enum(["disponibile", "assegnato", "utilizzato", "scaduto"]), scade_at: z.string().nullable(),
});
export function euro(cents: number) {
  return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(cents / 100);
}
export function canRedeem(credit: { stato: string; scade_at: string | null }, now = Date.now()) {
  return credit.stato === "assegnato" && credit.scade_at !== null && new Date(credit.scade_at).getTime() > now;
}