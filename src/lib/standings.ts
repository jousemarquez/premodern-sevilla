import { z } from "zod";

/** Forma del `data` de un snapshot publicado de clasificación. */
export const standingsDataSchema = z.object({
  rows: z.array(
    z.object({
      position: z.number().int().positive(),
      playerId: z.string(),
      displayName: z.string(),
      points: z.number(),
      events: z.array(z.object({ eventSlug: z.string(), eventName: z.string(), points: z.number().nullable(), counted: z.boolean().optional() })).default([]),
    }),
  ),
  explanation: z.string().optional(),
});

export type StandingsData = z.infer<typeof standingsDataSchema>;

/** Devuelve null si los datos no tienen el formato esperado (nunca se muestra una tabla corrupta). */
export function parseStandings(data: unknown): StandingsData | null {
  const parsed = standingsDataSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}
