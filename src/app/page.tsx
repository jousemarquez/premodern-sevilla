import Link from "next/link";
import { DecklistCard } from "@/components/DecklistCard";
import { EmptyState } from "@/components/EmptyState";
import { NextEventCard } from "@/components/NextEventCard";
import { ProvisionalNotice } from "@/components/ProvisionalNotice";
import { StandingsTable } from "@/components/StandingsTable";
import { deriveEventStatus, getActiveSeason, getEventSpots, getLatestCompletedEvents, getNextEvent, getPublishedStandings, listDecklists } from "@/lib/data/public";
import { formatDate } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/public";
import { siteConfig } from "@/lib/site";

export const revalidate = 300;

export default async function HomePage() {
  const [season, nextEvent, completed, decks] = await Promise.all([getActiveSeason(), getNextEvent(), getLatestCompletedEvents(3), listDecklists({ limit: 2 })]);
  const standings = season ? await getPublishedStandings(season.id) : null;
  const spots = nextEvent ? await getEventSpots(nextEvent.id) : null;
  const hasData = Boolean(season || nextEvent || completed.length || decks.length);

  return (
    <div className="space-y-14">
      <section className="rounded-xl border border-border bg-surface px-6 py-14 text-center sm:px-12">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent">Premodern · Sevilla</p>
        <h1 className="mt-4 text-4xl sm:text-6xl">{siteConfig.name}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
          La comunidad y competición local del formato Premodern de Magic: The Gathering en Sevilla.
          {season ? ` Temporada activa: ${season.name}.` : ""}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/liga" className="rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground hover:brightness-110">Ver la liga</Link>
          <Link href="/bases" className="rounded-md border border-border px-5 py-3 font-semibold hover:border-accent hover:text-accent">Bases y normativa</Link>
        </div>
      </section>

      {!hasData ? (
        <ProvisionalNotice>
          {isSupabaseConfigured()
            ? "Todavía no hay datos oficiales publicados."
            : "La web está en construcción y no está conectada a la base de datos. No se muestran datos de ejemplo."}
        </ProvisionalNotice>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="proxima">
          <h2 id="proxima" className="mb-3 text-2xl">Próxima jornada</h2>
          {nextEvent ? (
            <NextEventCard event={nextEvent} status={deriveEventStatus(nextEvent, spots)} />
          ) : (
            <EmptyState title="Sin jornada confirmada" action={{ href: "/liga", label: "Ver calendario" }}>
              Cuando la organización publique y confirme la próxima jornada, aparecerá aquí con fecha, sede e inscripción.
            </EmptyState>
          )}
        </section>
        <section aria-labelledby="clasif">
          <h2 id="clasif" className="mb-3 text-2xl">Clasificación</h2>
          {standings ? (
            <div className="space-y-2">
              <StandingsTable rows={standings.data.rows.slice(0, 5)} />
              <p className="text-xs text-muted">Actualizada: {formatDate(standings.calculatedAt)} · <Link href="/clasificacion" className="text-accent hover:underline">Ver completa</Link></p>
            </div>
          ) : (
            <EmptyState title="Clasificación pendiente de publicación" action={{ href: "/clasificacion", label: "Cómo se calculará" }}>
              Se mostrará cuando existan resultados publicados y reglas de puntuación aprobadas por la organización.
            </EmptyState>
          )}
        </section>
        <section aria-labelledby="resultados">
          <h2 id="resultados" className="mb-3 text-2xl">Últimos resultados</h2>
          {completed.length > 0 ? (
            <ul className="space-y-2">
              {completed.map((e) => (
                <li key={e.id} className="rounded-lg border border-border bg-surface p-4">
                  <Link href={`/jornadas/${e.slug}`} className="font-medium hover:text-accent">{e.name}</Link>
                  <span className="ml-2 text-sm text-muted">{formatDate(e.starts_at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Aún no hay resultados">Los resultados de cada jornada se publicarán tras su finalización.</EmptyState>
          )}
        </section>
        <section aria-labelledby="mazos">
          <h2 id="mazos" className="mb-3 text-2xl">Mazos destacados</h2>
          {decks.length > 0 ? (
            <div className="space-y-3">{decks.map((d) => (<DecklistCard key={d.id} deck={d} eventName={d.event_name} />))}</div>
          ) : (
            <EmptyState title="Aún no hay mazos publicados" action={{ href: "/mazos", label: "Ir al archivo de mazos" }}>
              Las listas se publican solo con autorización del jugador.
            </EmptyState>
          )}
        </section>
      </div>

      <section aria-labelledby="que-es" className="rounded-xl border border-border bg-surface-raised/40 p-6">
        <h2 id="que-es" className="text-2xl">¿Qué es Premodern?</h2>
        <p className="mt-3 max-w-prose text-muted">
          Premodern es un formato de Magic: The Gathering que permite cartas desde la 4.ª Edición (1995) hasta Scourge (2003), con el marco clásico de carta
          antiguo. Consulta la lista de prohibiciones y las reglas vigentes antes de montar tu mazo.
        </p>
        <p className="mt-3 text-sm text-muted">Texto divulgativo provisional, pendiente de revisión por la organización.</p>
      </section>
    </div>
  );
}
