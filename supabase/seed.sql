-- Datos iniciales OPCIONALES (no se aplican solos). Ejecutar a mano en el SQL Editor cuando la organización lo confirme.
-- Origen: anuncio público del mensual de diciembre. Se crea en BORRADOR y con inscripción cerrada:
-- nada se publica hasta que la organización lo decida.

insert into public.seasons (name, slug, status)
values ('Temporada 2026-27', 'temporada-2026-27', 'draft')
on conflict (slug) do nothing;

insert into public.events (
  season_id, name, slug, event_type, starts_at, venue_name, venue_address,
  capacity, format_details, entry_fee, registration_status, status, description
)
select s.id, 'Mensual de diciembre', 'mensual-diciembre-2026', 'league',
  '2026-12-20 10:30:00+01', 'Jupiter Juegos Sevilla', 'Calle Febo, 15 (Sevilla)',
  24, 'Sistema suizo, máximo 4 rondas. Se requiere Companion. No se requiere lista de mazo. Proxies permitidos: hasta 8.',
  10.00, 'closed', 'draft',
  'Inscripción 10 € en efectivo. Premios: 100 % de la recaudación.'
from public.seasons s where s.slug = 'temporada-2026-27'
on conflict (season_id, slug) do nothing;
