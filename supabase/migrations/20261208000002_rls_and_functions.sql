-- Fase 2 · Roles, funciones auxiliares, RLS, auditoría e inscripción controlada.

-- ---------------------------------------------------------------- permisos
-- Partimos de cero: ningún acceso por defecto para los roles de la API.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

-- ------------------------------------------------------ funciones de rol
create or replace function public.app_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where user_id = auth.uid()
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.app_role() = 'admin', false)
$$;

-- admin u organizer
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.app_role() in ('admin', 'organizer'), false)
$$;

-- admin, organizer o editor (contenido)
create or replace function public.is_content_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.app_role() in ('admin', 'organizer', 'editor'), false)
$$;

-- Una jornada es pública si no es borrador y su temporada no es borrador.
create or replace function public.event_is_public(p_event_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.events e
    join public.seasons s on s.id = e.season_id
    where e.id = p_event_id
      and e.status in ('published', 'completed', 'cancelled')
      and s.status in ('active', 'completed', 'archived')
  )
$$;

grant execute on function public.app_role(), public.is_admin(), public.is_staff(),
  public.is_content_editor(), public.event_is_public(uuid) to anon, authenticated;

-- ------------------------------------------- perfil automático para cuentas
-- El alta de cuentas está cerrada (enable_signup = false); las crea un admin.
-- Nunca se usa el email para el slug público.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, display_name, slug, role, is_public)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), 'Jugador'),
    'jugador-' || replace(new.id::text, '-', ''),
    'player',
    false
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------- protección contra escalada de privilegios
-- Solo un admin puede crear/convertir perfiles con rol distinto de 'player'.
-- Sin sesión de usuario (auth.uid() nulo: migraciones, service_role en servidor) se permite.
create or replace function public.guard_profile_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' and new.role <> 'player' then
      raise exception 'only_admin_can_assign_roles' using errcode = '42501';
    end if;
    if tg_op = 'UPDATE' and new.role is distinct from old.role then
      raise exception 'only_admin_can_assign_roles' using errcode = '42501';
    end if;
    if tg_op = 'UPDATE' and new.user_id is distinct from old.user_id then
      raise exception 'user_link_is_immutable' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;

create trigger profiles_guard_role before insert or update on public.profiles
  for each row execute function public.guard_profile_role();

-- ----------------------------------------------------------------- auditoría
create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_actor uuid;
  v_id uuid;
begin
  select id into v_actor from public.profiles where user_id = auth.uid();
  v_id := case when tg_op = 'DELETE' then (to_jsonb(old) ->> 'id')::uuid else (to_jsonb(new) ->> 'id')::uuid end;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (v_actor, lower(tg_op), tg_table_name, v_id, jsonb_build_object('actor_auth_uid', auth.uid()));
  return null;
end $$;

create trigger seasons_audit after insert or update or delete on public.seasons for each row execute function public.audit_row();
create trigger events_audit after insert or update or delete on public.events for each row execute function public.audit_row();
create trigger decklists_audit after insert or update or delete on public.decklists for each row execute function public.audit_row();
create trigger pages_audit after insert or update or delete on public.pages for each row execute function public.audit_row();
create trigger standings_audit after insert or update or delete on public.standings_snapshots for each row execute function public.audit_row();

create or replace function public.audit_role_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role then
    insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    values ((select id from public.profiles where user_id = auth.uid()), 'role_change', 'profiles', new.id,
            jsonb_build_object('from', old.role, 'to', new.role));
  end if;
  return null;
end $$;

create trigger profiles_role_audit after update on public.profiles for each row execute function public.audit_role_change();

-- ----------------------------------------------------------------------- RLS
alter table public.profiles enable row level security;
alter table public.seasons enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.event_players enable row level security;
alter table public.event_results enable row level security;
alter table public.decklists enable row level security;
alter table public.standings_snapshots enable row level security;
alter table public.pages enable row level security;
alter table public.audit_logs enable row level security;

-- Privilegios de tabla (RLS filtra después). Nada de lectura pública de registrations/audit_logs.
grant select on public.seasons, public.events, public.event_players, public.event_results,
  public.decklists, public.standings_snapshots, public.pages, public.profiles to anon, authenticated;
grant insert, update, delete on public.seasons, public.events, public.event_players, public.event_results,
  public.decklists, public.standings_snapshots, public.pages, public.profiles to authenticated;
grant select, update on public.registrations to authenticated;
grant select on public.audit_logs to authenticated;

-- profiles
create policy profiles_read on public.profiles for select
  using (is_public or user_id = auth.uid() or public.is_staff());
create policy profiles_update_own on public.profiles for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy profiles_staff_insert on public.profiles for insert to authenticated
  with check (public.is_staff());
create policy profiles_staff_update on public.profiles for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy profiles_admin_delete on public.profiles for delete to authenticated
  using (public.is_admin());

-- seasons
create policy seasons_public_read on public.seasons for select
  using (status in ('active', 'completed', 'archived'));
create policy seasons_staff_read on public.seasons for select to authenticated using (public.is_staff());
create policy seasons_staff_write on public.seasons for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- events
create policy events_public_read on public.events for select using (public.event_is_public(id));
create policy events_staff_read on public.events for select to authenticated using (public.is_staff());
create policy events_staff_write on public.events for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- registrations: sin lectura pública ni inserción directa (solo register_for_event)
create policy registrations_staff_read on public.registrations for select to authenticated using (public.is_staff());
create policy registrations_staff_update on public.registrations for update to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- event_players / event_results
create policy event_players_public_read on public.event_players for select using (public.event_is_public(event_id));
create policy event_players_staff_read on public.event_players for select to authenticated using (public.is_staff());
create policy event_players_staff_write on public.event_players for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

create policy event_results_public_read on public.event_results for select using (public.event_is_public(event_id));
create policy event_results_staff_read on public.event_results for select to authenticated using (public.is_staff());
create policy event_results_staff_write on public.event_results for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- decklists: solo publicadas (y con jornada pública) para el público
create policy decklists_public_read on public.decklists for select
  using (is_published and public.event_is_public(event_id));
create policy decklists_staff_read on public.decklists for select to authenticated using (public.is_staff());
create policy decklists_staff_write on public.decklists for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- standings_snapshots
create policy standings_public_read on public.standings_snapshots for select using (is_published);
create policy standings_staff_read on public.standings_snapshots for select to authenticated using (public.is_staff());
create policy standings_staff_write on public.standings_snapshots for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- pages: editors, organizers y admin
create policy pages_public_read on public.pages for select using (status = 'published');
create policy pages_editor_read on public.pages for select to authenticated using (public.is_content_editor());
create policy pages_editor_write on public.pages for all to authenticated
  using (public.is_content_editor()) with check (public.is_content_editor());

-- audit_logs: solo lectura para admin; las escrituras las hacen los triggers
create policy audit_admin_read on public.audit_logs for select to authenticated using (public.is_admin());

-- ------------------------------------------------ nombres públicos de jugadores
-- Vista de propietario (omite RLS a propósito) que expone SOLO id, nombre y slug de
-- quienes tienen perfil público o aparecen en una jornada pública. Sin email ni bio.
create view public.public_players as
  select p.id, p.display_name, p.slug
  from public.profiles p
  where p.is_public
     or exists (select 1 from public.event_players ep where ep.player_id = p.id and public.event_is_public(ep.event_id));
grant select on public.public_players to anon, authenticated;

-- ---------------------------------------------------------- inscripción segura
create or replace function public.register_for_event(
  p_event_id uuid,
  p_display_name text,
  p_email text,
  p_privacy_accepted boolean
) returns table (registration_id uuid, status text)
language plpgsql security definer set search_path = public as $$
declare
  v_event public.events%rowtype;
  v_taken integer;
  v_status text;
  v_id uuid;
begin
  if p_privacy_accepted is not true then
    raise exception 'privacy_not_accepted' using errcode = 'P0001';
  end if;

  -- Bloqueo de la fila para evitar sobreaforo con inscripciones simultáneas.
  select * into v_event from public.events where id = p_event_id for update;
  if not found or not public.event_is_public(p_event_id) or v_event.status <> 'published' then
    raise exception 'event_not_available' using errcode = 'P0001';
  end if;
  if v_event.registration_status not in ('open', 'waitlist') then
    raise exception 'registration_closed' using errcode = 'P0001';
  end if;

  select count(*) into v_taken from public.registrations r
    where r.event_id = p_event_id and r.status in ('pending', 'confirmed');

  if v_event.registration_status = 'waitlist' or (v_event.capacity is not null and v_taken >= v_event.capacity) then
    v_status := 'waitlist';
  else
    v_status := 'pending';
  end if;

  begin
    insert into public.registrations (event_id, display_name, email, status, privacy_accepted_at)
    values (p_event_id, btrim(p_display_name), btrim(p_email), v_status, now())
    returning id into v_id;
  exception when unique_violation then
    raise exception 'already_registered' using errcode = 'P0001';
  end;

  return query select v_id, v_status;
end $$;

grant execute on function public.register_for_event(uuid, text, text, boolean) to anon, authenticated;

-- Plazas visibles para el público sin exponer datos personales.
create or replace function public.event_spots(p_event_id uuid)
returns table (capacity integer, taken integer)
language sql stable security definer set search_path = public as $$
  select e.capacity,
         (select count(*)::integer from public.registrations r
           where r.event_id = e.id and r.status in ('pending', 'confirmed'))
  from public.events e
  where e.id = p_event_id and public.event_is_public(e.id)
$$;
grant execute on function public.event_spots(uuid) to anon, authenticated;
