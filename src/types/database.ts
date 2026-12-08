/**
 * Tipos de la base de datos. Escritos a mano para la Fase 2 en local.
 * Cuando exista el stack local de Supabase, regenerar con:
 *   npx supabase gen types typescript --local > src/types/database.ts
 */
export type AppRole = "admin" | "organizer" | "editor" | "player";
export type SeasonStatus = "draft" | "active" | "completed" | "archived";
export type EventType = "league" | "open" | "final" | "special";
export type RegistrationStatusEvent = "closed" | "open" | "waitlist" | "cancelled";
export type EventRecordStatus = "draft" | "published" | "completed" | "cancelled";
export type RegistrationStatus = "pending" | "confirmed" | "waitlist" | "cancelled";
export type MatchResult = "win" | "draw" | "loss" | "bye";

export type Profile = {
  id: string; user_id: string | null; display_name: string; slug: string; role: AppRole;
  avatar_url: string | null; bio: string | null; is_public: boolean; created_at: string; updated_at: string;
};
export type Season = {
  id: string; name: string; slug: string; description: string | null; start_date: string | null; end_date: string | null;
  status: SeasonStatus; ruleset: Record<string, unknown>; created_at: string; updated_at: string;
};
export type EventRow = {
  id: string; season_id: string; name: string; slug: string; event_number: number | null; event_type: EventType;
  starts_at: string | null; venue_name: string | null; venue_address: string | null; capacity: number | null;
  format_details: string | null; entry_fee: number | null; registration_status: RegistrationStatusEvent;
  status: EventRecordStatus; description: string | null; created_at: string; updated_at: string;
};
export type Registration = {
  id: string; event_id: string; player_id: string | null; display_name: string; email: string;
  status: RegistrationStatus; privacy_accepted_at: string; created_at: string; updated_at: string;
};
export type EventPlayer = {
  id: string; event_id: string; player_id: string; standing_position: number | null; match_points: number | null;
  wins: number; draws: number; losses: number; dropped: boolean;
};
export type EventResult = {
  id: string; event_id: string; player_id: string; round_number: number | null; opponent_id: string | null;
  result: MatchResult; points: number | null; source: string | null; created_at: string;
};
export type DeckEntry = { name: string; quantity: number };
export type Decklist = {
  id: string; event_id: string; player_id: string | null; player_display_name: string; deck_name: string | null;
  archetype: string | null; mainboard: DeckEntry[]; sideboard: DeckEntry[]; player_consent_at: string | null;
  is_published: boolean; published_at: string | null; created_at: string; updated_at: string;
};
export type StandingsSnapshot = {
  id: string; season_id: string; calculated_at: string; ruleset_version: string; data: unknown; is_published: boolean;
};
export type PageRow = {
  id: string; slug: string; title: string; content: string; status: "draft" | "published";
  published_at: string | null; updated_by: string | null; created_at: string; updated_at: string;
};
export type AuditLog = {
  id: string; actor_id: string | null; action: string; entity_type: string; entity_id: string | null;
  metadata: Record<string, unknown>; created_at: string;
};
