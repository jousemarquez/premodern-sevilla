import { z } from "zod";
import { displayNameSchema } from "./common";

export const registrationSchema = z.object({
  eventId: z.uuid(),
  displayName: displayNameSchema,
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  privacyAccepted: z.literal(true, { error: "Debes aceptar la política de privacidad" }),
  /** Honeypot anti-spam: debe llegar vacío. */
  website: z.string().max(0).optional(),
});

export type RegistrationInput = z.infer<typeof registrationSchema>;
