# Liga Sevillana de Premodern

Web de la Liga Sevillana de Premodern (Magic: The Gathering, formato Premodern).
Estado: **Fase 1 completa** (base visual) y **Fase 2 en local** (esquema, RLS y validación) y **Fase 3** (páginas públicas conectadas); sin proyecto Supabase remoto.

## Requisitos
Node.js 20+ y npm.

## Comandos
| Comando | Descripción |
|---|---|
| `npm install` | Instala dependencias |
| `npm run dev` | Servidor de desarrollo en http://localhost:3000 |
| `npm run build` | Build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript estricto (`tsc --noEmit`) |
| `npm run test` | Tests con Vitest |

## Configuración
Copia `.env.example` a `.env.local`. En la Fase 1 solo se usa `NEXT_PUBLIC_SITE_URL`.
Las variables de Supabase se usarán desde la Fase 2; `SUPABASE_SERVICE_ROLE_KEY` es solo de servidor.

## Estructura
- `src/app` — rutas (App Router). Dinámicas (`jornadas/[slug]`, `temporadas/[slug]`, `jugadores/[slug]`) devuelven 404 hasta la Fase 3.
- `src/components` — Logo, SiteHeader, MobileNav, SiteFooter, EmptyState, StatusBadge, ProvisionalNotice, PageHeader.
- `src/lib` — `site.ts` (configuración editable; `null` = dato pendiente), `status.ts`.
- `src/types`, `supabase/migrations` (vacío; Fase 2), `tests`.

## Decisiones
- Next.js 16 (App Router), React 19, TypeScript estricto (+ `noUncheckedIndexedAccess`), Tailwind CSS 4, Vitest + Testing Library.
- Tokens de color en `src/app/globals.css` (carbón azulado, marfil, verde profundo, cobre). Fuentes del sistema (serif para titulares) para evitar dependencias externas.
- Estados con texto + símbolo, no solo color. Enlace "Saltar al contenido", foco visible, `prefers-reduced-motion`.
- Logotipo tipográfico provisional, sustituible. No se usan recursos de Wizards ni de la web de referencia.
- Ningún dato inventado: calendario, clasificación, resultados y mazos muestran estados vacíos. Textos institucionales y legales marcados como provisionales.
- Botón de inscripción deshabilitado y explicado hasta que exista una jornada abierta.
- shadcn/ui, Zod, React Hook Form y Supabase se incorporarán cuando aporten valor (formularios y Fase 2).

## Datos que debe aportar la organización
1. Nombre definitivo, dominio aprobado y logotipo/activos gráficos.
2. Texto de presentación de la liga y datos de contacto (email, Discord/comunidad, redes).
3. Sede(s) y dirección.
4. Calendario de la temporada: fechas, horas, formato, plazas y precio (si lo hay).
5. Bases y normativa, con fecha de vigencia.
6. Sistema de puntuación y desempates (resultados que cuentan, drops, ausencias, Opens).
7. Si las inscripciones son gratuitas o de pago, y quién administra la web (roles).
8. Textos legales (privacidad, cookies, aviso legal) revisados legalmente.
9. Política de publicación de participantes y consentimiento para decklists y fotos.

## Fase 2 (local)
- `supabase/migrations/…0001_schema.sql`: tablas, constraints e índices de `DATABASE.md`.
- `supabase/migrations/…0002_rls_and_functions.sql`: roles, RLS, auditoría, `register_for_event` (inscripción controlada con aforo y lista de espera), `event_spots` y la vista `public_players`.
- `tests/db/rls.test.ts`: 15 pruebas de permisos que aplican las migraciones sobre Postgres embebido (PGlite) con un stub de Auth. Corren con `npm run test`; no necesitan Docker ni cuenta de Supabase.
- `src/lib/validation` (Zod), `src/lib/auth/roles.ts` (matriz de permisos), `src/lib/supabase/{client,server,admin}.ts`, `src/types/database.ts`.

Desviaciones respecto a `DATABASE.md` (a validar):
- `profiles.id` es propio y `user_id` es opcional, para registrar jugadores sin cuenta.
- `decklists.player_consent_at`: no se puede publicar una lista sin consentimiento.
- `pages.content` es Markdown (texto) y solo una temporada puede estar `active`.
- `public_players` expone solo id, nombre y slug de jugadores con perfil público o presentes en jornadas públicas. **Decisión pendiente de la organización:** si se publican nombres de participantes.

Pendiente (necesita Supabase real o decisiones): aplicar migraciones con `supabase start`/`db push`, regenerar tipos, pruebas con Auth real, Storage, login y panel (Fase 4).

## Fase 3 (páginas públicas conectadas)
- `src/lib/data/public.ts`: lecturas anónimas (RLS) de temporadas, jornadas, resultados, mazos, clasificación publicada y páginas. Sin `NEXT_PUBLIC_SUPABASE_*` devuelve vacío: las páginas muestran estados vacíos y **no hay datos demo**.
- Páginas con revalidación cada 5 min: inicio, liga, clasificación, jornadas, mazos, temporadas y bases. Sitemap dinámico.
- Clasificación: solo se muestra un snapshot publicado con formato válido (`src/lib/standings.ts`). Decklists: copiar en formato MTGO.
- Bases: se renderizan como texto plano (React escapa el contenido); un renderizado Markdown sanitizado queda para el panel de administración.
- No verificado contra un Supabase real: las consultas PostgREST se comprobarán al aplicar las migraciones con `supabase start`.
- Pendiente de decisión: `/jornadas/[slug]` resuelve por slug y, si se repite entre temporadas, muestra la más reciente (alternativa: URLs con prefijo de temporada).
- El formulario de inscripción (RPC `register_for_event` ya lista) llega en la Fase 5; mientras tanto el botón está deshabilitado y explicado.

## Siguiente fase
Fase 4: login, roles y panel de administración (CRUD, importación CSV, publicación). Requiere Supabase Auth: se puede preparar en local con `supabase start` si hay Docker.

## Despliegue
Vercel despliega automáticamente cada push a `master` mediante su integración con GitHub (no se usa GitHub Actions).
Las variables de entorno de la app (`NEXT_PUBLIC_*`, y `SUPABASE_SERVICE_ROLE_KEY` solo en servidor) se configuran en el proyecto de Vercel, nunca en el repositorio.
Dominio actual: https://premodernsevilla.vercel.app (provisional; dominio definitivo pendiente de aprobación de la organización).
Antes de subir cambios: `npm run lint && npm run typecheck && npm run test && npm run build`.
