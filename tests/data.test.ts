import { describe, expect, it } from "vitest";
import { toMtgoText, countCards } from "@/lib/decklist";
import { parseStandings } from "@/lib/standings";
import { deriveEventStatus, getActiveSeason, listDecklists } from "@/lib/data/public";
import type { EventRow } from "@/types/database";

const base = { registration_status: "closed", status: "published", capacity: 8 } as EventRow;

describe("decklist", () => {
  it("exporta en formato MTGO con sideboard separado", () => {
    const text = toMtgoText([{ name: "Counterspell", quantity: 4 }, { name: "Island", quantity: 20 }], [{ name: "Wrath of God", quantity: 2 }]);
    expect(text).toBe("4 Counterspell\n20 Island\n\n2 Wrath of God\n");
    expect(toMtgoText([{ name: "Island", quantity: 1 }], [])).toBe("1 Island\n");
    expect(countCards([{ name: "A", quantity: 3 }, { name: "B", quantity: 2 }])).toBe(5);
  });
});

describe("standings", () => {
  it("valida el formato del snapshot y rechaza datos corruptos", () => {
    expect(parseStandings({ rows: [{ position: 1, playerId: "p", displayName: "Ana", points: 9 }] })?.rows[0]?.events).toEqual([]);
    expect(parseStandings({ rows: [{ position: "x" }] })).toBeNull();
    expect(parseStandings(null)).toBeNull();
  });
});

describe("estado de jornada", () => {
  it("deriva el estado visible", () => {
    expect(deriveEventStatus({ ...base, status: "cancelled" }, null)).toBe("cancelled");
    expect(deriveEventStatus({ ...base, status: "completed" }, null)).toBe("completed");
    expect(deriveEventStatus(base, null)).toBeNull();
    expect(deriveEventStatus({ ...base, registration_status: "open" }, { capacity: 8, taken: 3 })).toBe("registration_open");
    expect(deriveEventStatus({ ...base, registration_status: "open" }, { capacity: 8, taken: 8 })).toBe("full");
    expect(deriveEventStatus({ ...base, registration_status: "waitlist" }, null)).toBe("waitlist");
  });
});

describe("sin Supabase configurado", () => {
  it("devuelve vacío, sin datos inventados", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    expect(await getActiveSeason()).toBeNull();
    expect(await listDecklists()).toEqual([]);
  });
});
