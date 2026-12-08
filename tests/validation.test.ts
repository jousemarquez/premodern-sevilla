import { describe, expect, it } from "vitest";
import { decklistInputSchema, deckSectionSchema } from "@/lib/validation/decklist";
import { registrationSchema } from "@/lib/validation/registration";
import { eventInputSchema, rulesetSchema, seasonInputSchema } from "@/lib/validation/season";
import { can } from "@/lib/auth/roles";

const uuid = "123e4567-e89b-42d3-a456-426614174000";

describe("decklist", () => {
  it("acepta listas válidas", () => {
    expect(deckSectionSchema.safeParse([{ name: "Counterspell", quantity: 4 }]).success).toBe(true);
  });
  it("rechaza cantidades no positivas y duplicados", () => {
    expect(deckSectionSchema.safeParse([{ name: "Island", quantity: 0 }]).success).toBe(false);
    expect(deckSectionSchema.safeParse([{ name: "Island", quantity: 1 }, { name: "island", quantity: 2 }]).success).toBe(false);
  });
  it("no permite publicar sin consentimiento", () => {
    const base = { eventId: uuid, playerId: null, playerDisplayName: "A", mainboard: [], sideboard: [], playerConsent: false, publish: true };
    expect(decklistInputSchema.safeParse(base).success).toBe(false);
    expect(decklistInputSchema.safeParse({ ...base, playerConsent: true }).success).toBe(true);
  });
});

describe("registro", () => {
  const ok = { eventId: uuid, displayName: " Ana ", email: " ANA@Example.es ", privacyAccepted: true };
  it("normaliza email y nombre", () => {
    const r = registrationSchema.parse(ok);
    expect(r.email).toBe("ana@example.es");
  });
  it("exige privacidad y honeypot vacío", () => {
    expect(registrationSchema.safeParse({ ...ok, privacyAccepted: false }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...ok, website: "spam" }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...ok, email: "no-es-email" }).success).toBe(false);
  });
});

describe("temporada y jornada", () => {
  it("valida fechas y slugs", () => {
    expect(seasonInputSchema.safeParse({ name: "T", slug: "Mala Slug", status: "draft" }).success).toBe(false);
    expect(seasonInputSchema.safeParse({ name: "T", slug: "t-1", status: "draft", startDate: "2027-02-01", endDate: "2027-01-01" }).success).toBe(false);
    expect(eventInputSchema.safeParse({ seasonId: uuid, name: "J1", slug: "j1", eventType: "league", registrationStatus: "closed", status: "draft" }).success).toBe(true);
  });
  it("el ruleset es estricto y nace sin aprobar", () => {
    const r = rulesetSchema.parse({
      version: "v0", points: { win: 3, draw: 1, loss: 0, bye: 3 }, countedEvents: null, dropPolicy: "keep_points", tiebreakers: [], openEventsCount: false,
    });
    expect(r.approved).toBe(false);
    expect(rulesetSchema.safeParse({ ...r, extra: 1 }).success).toBe(false);
  });
});

describe("roles", () => {
  it("aplica la matriz de permisos", () => {
    expect(can("admin", "users:manage")).toBe(true);
    expect(can("organizer", "users:manage")).toBe(false);
    expect(can("editor", "pages:write")).toBe(true);
    expect(can("editor", "registrations:read")).toBe(false);
    expect(can("player", "events:write")).toBe(false);
    expect(can(null, "pages:write")).toBe(false);
  });
});
