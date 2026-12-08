import { createPublicClient } from "@/lib/supabase/public";
import { parseStandings, type StandingsData } from "@/lib/standings";
import type { Decklist, EventRow, EventPlayer, PageRow, Season } from "@/types/database";
import type { EventStatus } from "@/types/status";

/**
 * Lecturas públicas. Dependen de RLS: solo devuelven datos publicados.
 * Sin Supabase configurado devuelven vacío/null (no hay datos demo).
 */

function fail(context: string, error: { message: string }): never {
  throw new Error(`Error al leer ${context}: ${error.message}`);
}

export async function getActiveSeason(): Promise<Season | null> {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("seasons").select("*").eq("status", "active").maybeSingle();
  if (error) fail("la temporada activa", error);
  return (data as Season | null) ?? null;
}

export async function listArchivedSeasons(): Promise<Season[]> {
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db.from("seasons").select("*").in("status", ["completed", "archived"]).order("start_date", { ascending: false });
  if (error) fail("las temporadas", error);
  return (data as Season[]) ?? [];
}

export async function getSeasonBySlug(slug: string): Promise<Season | null> {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("seasons").select("*").eq("slug", slug).maybeSingle();
  if (error) fail("la temporada", error);
  return (data as Season | null) ?? null;
}

export async function listEvents(seasonId: string): Promise<EventRow[]> {
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db.from("events").select("*").eq("season_id", seasonId).order("starts_at", { ascending: true, nullsFirst: false });
  if (error) fail("las jornadas", error);
  return (data as EventRow[]) ?? [];
}

/** Próxima jornada: publicada, con fecha futura confirmada. */
export async function getNextEvent(): Promise<EventRow | null> {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db
    .from("events").select("*").eq("status", "published").gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true }).limit(1);
  if (error) fail("la próxima jornada", error);
  return ((data as EventRow[])?.[0]) ?? null;
}

export async function getLatestCompletedEvents(limit = 3): Promise<EventRow[]> {
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db.from("events").select("*").eq("status", "completed").order("starts_at", { ascending: false }).limit(limit);
  if (error) fail("los últimos resultados", error);
  return (data as EventRow[]) ?? [];
}

/**
 * El slug es único solo por temporada; si coincide en varias, se muestra la más reciente.
 * Pendiente de decisión: URLs con prefijo de temporada.
 */
export async function getEventBySlug(slug: string): Promise<EventRow | null> {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("events").select("*").eq("slug", slug).order("starts_at", { ascending: false, nullsFirst: false }).limit(1);
  if (error) fail("la jornada", error);
  return ((data as EventRow[])?.[0]) ?? null;
}

export type StandingRow = EventPlayer & { display_name: string; slug: string | null };

export async function getEventStandings(eventId: string): Promise<StandingRow[]> {
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db.from("event_players").select("*").eq("event_id", eventId).order("standing_position", { ascending: true, nullsFirst: false });
  if (error) fail("los resultados", error);
  const rows = (data as EventPlayer[]) ?? [];
  if (rows.length === 0) return [];
  // Solo id, nombre y slug (vista pública): nunca email ni datos privados.
  const { data: names, error: nameErr } = await db.from("public_players").select("id, display_name, slug").in("id", rows.map((r) => r.player_id));
  if (nameErr) fail("los jugadores", nameErr);
  const byId = new Map((names ?? []).map((n) => [n.id as string, n]));
  return rows.map((r) => ({ ...r, display_name: (byId.get(r.player_id)?.display_name as string) ?? "Jugador", slug: (byId.get(r.player_id)?.slug as string) ?? null }));
}

export async function listDecklists(opts: { eventId?: string; limit?: number } = {}): Promise<(Decklist & { event_name: string | null })[]> {
  const db = createPublicClient();
  if (!db) return [];
  let q = db.from("decklists").select("*, events(name)").order("published_at", { ascending: false });
  if (opts.eventId) q = q.eq("event_id", opts.eventId);
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  if (error) fail("los mazos", error);
  return ((data ?? []) as unknown as (Decklist & { events: { name: string } | null })[]).map(({ events, ...d }) => ({ ...d, event_name: events?.name ?? null }));
}

export async function getPublishedStandings(seasonId: string): Promise<{ data: StandingsData; calculatedAt: string; rulesetVersion: string } | null> {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("standings_snapshots").select("*").eq("season_id", seasonId).eq("is_published", true).order("calculated_at", { ascending: false }).limit(1);
  if (error) fail("la clasificación", error);
  const row = data?.[0];
  if (!row) return null;
  const parsed = parseStandings(row.data);
  return parsed ? { data: parsed, calculatedAt: row.calculated_at as string, rulesetVersion: row.ruleset_version as string } : null;
}

export async function getPage(slug: string): Promise<PageRow | null> {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("pages").select("*").eq("slug", slug).maybeSingle();
  if (error) fail("la página", error);
  return (data as PageRow | null) ?? null;
}

export async function getEventSpots(eventId: string): Promise<{ capacity: number | null; taken: number } | null> {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.rpc("event_spots", { p_event_id: eventId });
  if (error) fail("las plazas", error);
  const row = (data as { capacity: number | null; taken: number }[] | null)?.[0];
  return row ?? null;
}

/** Estado visible de la jornada (null = programada sin inscripción abierta). */
export function deriveEventStatus(event: EventRow, spots: { capacity: number | null; taken: number } | null): EventStatus | null {
  if (event.status === "cancelled") return "cancelled";
  if (event.status === "completed") return "completed";
  if (event.status === "draft") return "draft";
  if (event.registration_status === "waitlist") return "waitlist";
  if (event.registration_status === "open") {
    return spots && spots.capacity !== null && spots.taken >= spots.capacity ? "full" : "registration_open";
  }
  return null;
}
