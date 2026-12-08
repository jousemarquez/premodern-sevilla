import { z } from "zod";

export const deckEntrySchema = z.object({
  name: z.string().trim().min(1).max(150),
  quantity: z.number().int().min(1).max(99),
});

/** Lista de cartas: cantidades positivas y sin entradas duplicadas (sin distinguir mayúsculas). */
export const deckSectionSchema = z.array(deckEntrySchema).superRefine((entries, ctx) => {
  const seen = new Set<string>();
  entries.forEach((entry, index) => {
    const key = entry.name.toLowerCase();
    if (seen.has(key)) {
      ctx.addIssue({ code: "custom", path: [index, "name"], message: `Carta duplicada: ${entry.name}` });
    }
    seen.add(key);
  });
});

export const decklistInputSchema = z.object({
  eventId: z.uuid(),
  playerId: z.uuid().nullable(),
  playerDisplayName: z.string().trim().min(1).max(80),
  deckName: z.string().trim().max(120).nullable().optional(),
  archetype: z.string().trim().max(80).nullable().optional(),
  mainboard: deckSectionSchema,
  sideboard: deckSectionSchema,
  /** Para publicar es obligatorio el consentimiento del jugador. */
  playerConsent: z.boolean(),
  publish: z.boolean(),
}).refine((d) => !d.publish || d.playerConsent, {
  path: ["publish"],
  message: "No se puede publicar sin la autorización del jugador",
});

export type DecklistInput = z.infer<typeof decklistInputSchema>;
