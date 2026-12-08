// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
let db: PGlite;

const ids = {
  admin: "00000000-0000-4000-8000-000000000001",
  organizer: "00000000-0000-4000-8000-000000000002",
  editor: "00000000-0000-4000-8000-000000000003",
  player: "00000000-0000-4000-8000-000000000004",
};
let seasonId = "";
let openEventId = "";
let draftEventId = "";
let smallEventId = "";

/** Ejecuta SQL como un rol de Supabase concreto (anon/authenticated) y usuario (JWT sub). */
async function as<T = Record<string, unknown>>(role: "anon" | "authenticated", user: string | null, sql: string) {
  await db.exec(`set role ${role}`);
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [user ?? ""]);
  try {
    return (await db.query<T>(sql)).rows;
  } finally {
    await db.exec(`reset role`);
    await db.query(`select set_config('request.jwt.claim.sub', '', false)`);
  }
}
const asUser = (who: keyof typeof ids, sql: string) => as("authenticated", ids[who], sql);
const asAnon = (sql: string) => as("anon", null, sql);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(readFileSync(path.join(root, "tests/db/supabase-stub.sql"), "utf8"));
  const dir = path.join(root, "supabase/migrations");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(path.join(dir, f), "utf8"));
  }

  for (const [name, id] of Object.entries(ids)) {
    await db.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)`, [
      id,
      `${name}@example.test`,
      JSON.stringify({ display_name: name }),
    ]);
  }
  // Sin sesión de usuario (auth.uid() nulo) se permite asignar roles: equivale a service_role/migración.
  for (const r of ["admin", "organizer", "editor"] as const) {
    await db.query(`update public.profiles set role = $1 where user_id = $2`, [r, ids[r]]);
  }

  seasonId = (await db.query<{ id: string }>(
    `insert into public.seasons (name, slug, status) values ('Temporada de prueba', 'prueba', 'active') returning id`,
  )).rows[0]!.id;
  await db.query(`insert into public.seasons (name, slug, status) values ('Borrador', 'borrador', 'draft')`);
  openEventId = (await db.query<{ id: string }>(
    `insert into public.events (season_id, name, slug, status, registration_status, capacity)
     values ($1, 'Jornada abierta', 'abierta', 'published', 'open', 2) returning id`, [seasonId],
  )).rows[0]!.id;
  draftEventId = (await db.query<{ id: string }>(
    `insert into public.events (season_id, name, slug, status) values ($1, 'Jornada borrador', 'borrador', 'draft') returning id`, [seasonId],
  )).rows[0]!.id;
  smallEventId = (await db.query<{ id: string }>(
    `insert into public.events (season_id, name, slug, status, registration_status) values ($1, 'Cerrada', 'cerrada', 'published', 'closed') returning id`, [seasonId],
  )).rows[0]!.id;
});

afterAll(async () => {
  await db.close();
});

describe("lectura pública", () => {
  it("el público no ve temporadas ni jornadas en borrador", async () => {
    const seasons = await asAnon(`select slug from public.seasons order by slug`);
    expect(seasons.map((s) => s.slug)).toEqual(["prueba"]);
    const events = await asAnon(`select slug from public.events order by slug`);
    expect(events.map((e) => e.slug)).toEqual(["abierta", "cerrada"]);
  });

  it("decklists sin publicar no son visibles; las publicadas sí", async () => {
    await db.query(
      `insert into public.decklists (event_id, player_display_name, mainboard) values ($1, 'A', '[]'), ($1, 'B', '[]')`,
      [openEventId],
    );
    await db.query(
      `update public.decklists set is_published = true, player_consent_at = now(), published_at = now() where player_display_name = 'B'`,
    );
    const rows = await asAnon(`select player_display_name as n from public.decklists`);
    expect(rows.map((r) => r.n)).toEqual(["B"]);
  });

  it("no se puede publicar una decklist sin consentimiento del jugador", async () => {
    await expect(
      db.query(`update public.decklists set is_published = true, published_at = now() where player_display_name = 'A'`),
    ).rejects.toThrow();
  });

  it("clasificación solo visible si el snapshot está publicado", async () => {
    await db.query(
      `insert into public.standings_snapshots (season_id, ruleset_version, data, is_published)
       values ($1, 'v0', '[]', false), ($1, 'v1', '[]', true)`, [seasonId],
    );
    const rows = await asAnon(`select ruleset_version as v from public.standings_snapshots`);
    expect(rows.map((r) => r.v)).toEqual(["v1"]);
  });

  it("páginas: solo las publicadas son públicas", async () => {
    await db.query(`insert into public.pages (slug, title, status) values ('bases', 'Bases', 'draft'), ('sobre', 'Sobre', 'published')`);
    const rows = await asAnon(`select slug from public.pages`);
    expect(rows.map((r) => r.slug)).toEqual(["sobre"]);
  });

  it("registrations, audit_logs y emails no son accesibles al público", async () => {
    await expect(asAnon(`select * from public.registrations`)).rejects.toThrow(/permission denied/);
    await expect(asAnon(`select * from public.audit_logs`)).rejects.toThrow(/permission denied/);
    await expect(
      asAnon(`insert into public.registrations (event_id, display_name, email, privacy_accepted_at) values ('${openEventId}', 'x', 'x@x.es', now())`),
    ).rejects.toThrow(/permission denied/);
    const cols = await asAnon(`select column_name from information_schema.columns where table_name = 'public_players'`);
    expect(cols.map((c) => c.column_name).sort()).toEqual(["display_name", "id", "slug"]);
  });

  it("public_players solo muestra perfiles públicos o de jornadas públicas", async () => {
    const hidden = (await db.query<{ id: string }>(
      `insert into public.profiles (display_name, slug, is_public) values ('Oculto', 'oculto', false) returning id`)).rows[0]!.id;
    const inEvent = (await db.query<{ id: string }>(
      `insert into public.profiles (display_name, slug, is_public) values ('En jornada', 'en-jornada', false) returning id`)).rows[0]!.id;
    await db.query(`insert into public.event_players (event_id, player_id) values ($1, $2)`, [openEventId, inEvent]);
    await db.query(`insert into public.event_players (event_id, player_id) values ($1, $2)`, [draftEventId, hidden]);
    const rows = await asAnon(`select slug from public.public_players order by slug`);
    const slugs = rows.map((r) => r.slug);
    expect(slugs).toContain("en-jornada");
    expect(slugs).not.toContain("oculto");
    const direct = await asAnon(`select slug from public.profiles where slug in ('oculto', 'en-jornada')`);
    expect(direct).toHaveLength(0);
  });
});

describe("inscripciones", () => {
  const reg = (event: string, name: string, email: string, ok = true) =>
    asAnon(`select * from public.register_for_event('${event}', '${name}', '${email}', ${ok})`);

  it("registra, aplica aforo y manda a lista de espera", async () => {
    expect((await reg(openEventId, "Ana", "ana@example.test"))[0]).toMatchObject({ status: "pending" });
    expect((await reg(openEventId, "Beto", "beto@example.test"))[0]).toMatchObject({ status: "pending" });
    expect((await reg(openEventId, "Cris", "cris@example.test"))[0]).toMatchObject({ status: "waitlist" });
    const spots = await asAnon(`select * from public.event_spots('${openEventId}')`);
    expect(spots[0]).toMatchObject({ capacity: 2, taken: 2 });
  });

  it("rechaza duplicados (sin distinguir mayúsculas), sin privacidad, cerradas y borradores", async () => {
    await expect(reg(openEventId, "Ana2", "ANA@example.test")).rejects.toThrow(/already_registered/);
    await expect(reg(openEventId, "Zoe", "zoe@example.test", false)).rejects.toThrow(/privacy_not_accepted/);
    await expect(reg(smallEventId, "Zoe", "zoe@example.test")).rejects.toThrow(/registration_closed/);
    await expect(reg(draftEventId, "Zoe", "zoe@example.test")).rejects.toThrow(/event_not_available/);
  });

  it("organización lee registros; editor y jugador no", async () => {
    expect((await asUser("organizer", `select email from public.registrations`)).length).toBe(3);
    expect(await asUser("editor", `select * from public.registrations`)).toHaveLength(0);
    expect(await asUser("player", `select * from public.registrations`)).toHaveLength(0);
  });
});

describe("roles y permisos de escritura", () => {
  it("organizer puede gestionar temporadas y jornadas; editor y jugador no", async () => {
    await asUser("organizer", `insert into public.seasons (name, slug) values ('Nueva', 'nueva')`);
    await expect(asUser("editor", `insert into public.seasons (name, slug) values ('X', 'x')`)).rejects.toThrow(/row-level security/);
    await expect(asUser("player", `insert into public.events (season_id, name, slug) values ('${seasonId}', 'X', 'x')`)).rejects.toThrow(/row-level security/);
    const upd = await asUser("player", `update public.seasons set name = 'hack' where slug = 'prueba' returning id`);
    expect(upd).toHaveLength(0);
  });

  it("editor gestiona páginas; jugador no", async () => {
    await asUser("editor", `insert into public.pages (slug, title) values ('nueva-pagina', 'N')`);
    await expect(asUser("player", `insert into public.pages (slug, title) values ('hack', 'H')`)).rejects.toThrow(/row-level security/);
  });

  it("nadie sin ser admin puede escalar privilegios", async () => {
    await expect(asUser("player", `update public.profiles set role = 'admin' where user_id = '${ids.player}'`)).rejects.toThrow(/only_admin_can_assign_roles/);
    await expect(asUser("organizer", `update public.profiles set role = 'admin' where user_id = '${ids.player}'`)).rejects.toThrow(/only_admin_can_assign_roles/);
    await expect(
      asUser("organizer", `insert into public.profiles (display_name, slug, role) values ('Z', 'z', 'admin')`),
    ).rejects.toThrow(/only_admin_can_assign_roles/);
    await asUser("admin", `update public.profiles set role = 'editor' where user_id = '${ids.player}'`);
    await asUser("admin", `update public.profiles set role = 'player' where user_id = '${ids.player}'`);
  });

  it("el jugador edita su perfil pero no el de otros", async () => {
    await asUser("player", `update public.profiles set bio = 'hola' where user_id = '${ids.player}'`);
    const other = await asUser("player", `update public.profiles set bio = 'hack' where user_id = '${ids.editor}' returning id`);
    expect(other).toHaveLength(0);
  });
});

describe("auditoría", () => {
  it("registra cambios y solo el admin puede leerla", async () => {
    const rows = await asUser("admin", `select action, entity_type from public.audit_logs`);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.some((r) => r.entity_type === "events")).toBe(true);
    expect(rows.some((r) => r.action === "role_change")).toBe(true);
    expect(await asUser("organizer", `select * from public.audit_logs`)).toHaveLength(0);
  });
});
