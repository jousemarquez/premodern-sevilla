import { z } from "zod";
import { slugSchema } from "./common";

/**
 * FORMA PROVISIONAL del ruleset. La organización aún no ha aprobado ningún sistema de puntuación:
 * nada aquí es definitivo y `approved` es false hasta que lo decida la organización.
 * Un ruleset sin aprobar no debe generar clasificación publicada.
 */
export const rulesetSchema = z.object({
  version: z.string().min(1),
  approved: z.boolean().default(false),
  points: z.object({ win: z.number(), draw: z.number(), loss: z.number(), bye: z.number() }),
  /** Número de mejores jornadas que cuentan; null = todas. */
  countedEvents: z.number().int().positive().nullable(),
  absencePoints: z.number().default(0),
  dropPolicy: z.enum(["keep_points", "zero_event"]),
  tiebreakers: z.array(z.string().min(1)).min(0),
  openEventsCount: z.boolean(),
}).strict();

export const seasonInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: slugSchema,
  description: z.string().max(2000).nullable().optional(),
  startDate: z.iso.date().nullable().optional(),
  endDate: z.iso.date().nullable().optional(),
  status: z.enum(["draft", "active", "completed", "archived"]),
}).refine((s) => !s.startDate || !s.endDate || s.endDate >= s.startDate, {
  path: ["endDate"],
  message: "La fecha de fin no puede ser anterior a la de inicio",
});

export const eventInputSchema = z.object({
  seasonId: z.uuid(),
  name: z.string().trim().min(1).max(120),
  slug: slugSchema,
  eventNumber: z.number().int().positive().nullable().optional(),
  eventType: z.enum(["league", "open", "final", "special"]),
  startsAt: z.iso.datetime({ offset: true }).nullable().optional(),
  venueName: z.string().max(120).nullable().optional(),
  venueAddress: z.string().max(200).nullable().optional(),
  capacity: z.number().int().positive().nullable().optional(),
  entryFee: z.number().min(0).nullable().optional(),
  registrationStatus: z.enum(["closed", "open", "waitlist", "cancelled"]),
  status: z.enum(["draft", "published", "completed", "cancelled"]),
});
