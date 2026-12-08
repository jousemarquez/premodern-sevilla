import type { DeckEntry } from "@/types/database";

/** Texto compatible con la importación de MTGO: mainboard, línea en blanco y sideboard. */
export function toMtgoText(mainboard: DeckEntry[], sideboard: DeckEntry[]): string {
  const line = (e: DeckEntry) => `${e.quantity} ${e.name}`;
  const parts = [mainboard.map(line).join("\n")];
  if (sideboard.length > 0) parts.push(sideboard.map(line).join("\n"));
  return parts.join("\n\n") + "\n";
}

export const countCards = (entries: DeckEntry[]) => entries.reduce((n, e) => n + e.quantity, 0);
