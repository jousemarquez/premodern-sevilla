-- Fase 2 · Esquema base de la Liga Sevillana de Premodern.
-- Todas las tablas del esquema public tienen RLS (ver migración 0002).


-- ---------------------------------------------------------------- utilidades
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ------------------------------------------------------------------ profiles
-- Un perfil es una persona (jugador/organizador). `user_id` enlaza con una cuenta
-- de Auth solo cuando la persona tiene acceso; así la organización puede registrar
-- jugadores sin cuenta. (Ajuste respecto a DATABASE.md: id propio + user_id opcional.)
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  display_name text not null check (char_length(display_name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  role text not null default 'player' check (role in ('admin', 'organizer', 'editor', 'player')),
  avatar_url text,
  bio text check (char_length(bio) <= 1000),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_slug_idx on public.profiles (slug);
create index profiles_user_id_idx on public.profiles (user_id);

-- ------------------------------------------------------------------- seasons
create table public.seasons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  start_date date,
  end_date date,
  status text not null default 'draft' check (status in ('draft', 'active', 'completed', 'archived')),
  -- Reglas de puntuación configurables y versionadas. Sin reglas aprobadas = {}.
  ruleset jsonb not null default '{}'::jsonb check (jsonb_typeof(ruleset) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);
create index seasons_slug_idx on public.seasons (slug);
-- Como máximo una temporada activa.
create unique index seasons_single_active_idx on public.seasons ((status)) where status = 'active';

-- ------------------------------------------------------------------- events
create table public.events (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete restrict,
  name text not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  event_number integer check (event_number > 0),
  event_type text not null default 'league' check (event_type in ('league', 'open', 'final', 'special')),
  starts_at timestamptz,
  venue_name text,
  venue_address text,
  capacity integer check (capacity > 0),
  format_details text,
  entry_fee numeric(8, 2) check (entry_fee >= 0),
  registration_status text not null default 'closed' check (registration_status in ('closed', 'open', 'waitlist', 'cancelled')),
  status text not null default 'draft' check (status in ('draft', 'published', 'completed', 'cancelled')),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (season_id, slug)
);
create index events_season_starts_idx on public.events (season_id, starts_at);

-- ------------------------------------------------------------ registrations
create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  player_id uuid references public.profiles (id) on delete set null,
  display_name text not null check (char_length(display_name) between 1 and 80),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254), -- privado
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'waitlist', 'cancelled')),
  privacy_accepted_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index registrations_event_status_idx on public.registrations (event_id, status);
-- Evita inscripciones duplicadas activas con el mismo email en una jornada.
create unique index registrations_unique_active_email_idx
  on public.registrations (event_id, lower(email)) where status <> 'cancelled';

-- ------------------------------------------------------------ event_players
create table public.event_players (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  player_id uuid not null references public.profiles (id) on delete restrict,
  standing_position integer check (standing_position > 0),
  match_points numeric(6, 2) check (match_points >= 0),
  wins integer not null default 0 check (wins >= 0),
  draws integer not null default 0 check (draws >= 0),
  losses integer not null default 0 check (losses >= 0),
  dropped boolean not null default false,
  unique (event_id, player_id)
);
create index event_players_event_pos_idx on public.event_players (event_id, standing_position);

-- ------------------------------------------------------------ event_results
-- Resultados originales por ronda. La clasificación se calcula a partir de ellos.
create table public.event_results (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  player_id uuid not null references public.profiles (id) on delete restrict,
  round_number integer check (round_number > 0),
  opponent_id uuid references public.profiles (id) on delete restrict,
  result text not null check (result in ('win', 'draw', 'loss', 'bye')),
  points numeric(6, 2) check (points >= 0),
  source text,
  created_at timestamptz not null default now()
);
create index event_results_event_idx on public.event_results (event_id, round_number);

-- ----------------------------------------------------------------- decklists
create table public.decklists (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  player_id uuid references public.profiles (id) on delete set null,
  player_display_name text not null,
  deck_name text,
  archetype text,
  mainboard jsonb not null default '[]'::jsonb check (jsonb_typeof(mainboard) = 'array'),
  sideboard jsonb not null default '[]'::jsonb check (jsonb_typeof(sideboard) = 'array'),
  -- El jugador debe autorizar la publicación; no se publica sin consentimiento.
  player_consent_at timestamptz,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not is_published or (player_consent_at is not null and published_at is not null))
);
create index decklists_event_published_idx on public.decklists (event_id, is_published);

-- ------------------------------------------------------ standings_snapshots
create table public.standings_snapshots (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete restrict,
  calculated_at timestamptz not null default now(),
  ruleset_version text not null,
  data jsonb not null,
  is_published boolean not null default false
);
create index standings_season_idx on public.standings_snapshots (season_id, calculated_at desc);

-- --------------------------------------------------------------------- pages
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  content text not null default '', -- Markdown; debe sanitizarse al renderizar
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- --------------------------------------------------------------- audit_logs
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

-- ------------------------------------------------------------ updated_at trg
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger seasons_updated before update on public.seasons for each row execute function public.set_updated_at();
create trigger events_updated before update on public.events for each row execute function public.set_updated_at();
create trigger registrations_updated before update on public.registrations for each row execute function public.set_updated_at();
create trigger decklists_updated before update on public.decklists for each row execute function public.set_updated_at();
create trigger pages_updated before update on public.pages for each row execute function public.set_updated_at();
