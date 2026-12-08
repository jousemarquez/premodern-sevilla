import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DecklistCard } from "@/components/DecklistCard";
import { EmptyState } from "@/components/EmptyState";
import { EventCard } from "@/components/EventCard";
import { PageHeader } from "@/components/PageHeader";
import { deriveEventStatus, getEventBySlug, getEventSpots, getEventStandings, listDecklists } from "@/lib/data/public";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  return event ? { title: event.name, description: `Jornada ${event.name}: resultados y mazos.` } : { title: "Jornada" };
}

export default async function JornadaPage({ params }: Props) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();
  const [spots, standings, decks] = await Promise.all([getEventSpots(event.id), getEventStandings(event.id), listDecklists({ eventId: event.id })]);

  return (
    <div className="space-y-10">
      <PageHeader title={event.name} intro={event.description ?? undefined} />
      <EventCard event={event} status={deriveEventStatus(event, spots)} spotsLabel={spots && spots.capacity !== null ? `${Math.min(spots.taken, spots.capacity)} / ${spots.capacity}` : null} />

      <section aria-labelledby="resultados">
        <h2 id="resultados" className="mb-3 text-2xl">Resultados</h2>
        {standings.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[420px] text-left text-sm">
              <caption className="sr-only">Resultados de la jornada</caption>
              <thead className="bg-surface-raised text-xs uppercase tracking-wide text-muted">
                <tr><th scope="col" className="px-4 py-3">Pos.</th><th scope="col" className="px-4 py-3">Jugador</th><th scope="col" className="px-4 py-3 text-right">V-E-D</th><th scope="col" className="px-4 py-3 text-right">Puntos</th></tr>
              </thead>
              <tbody>
                {standings.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="tabular px-4 py-3">{r.standing_position ?? "—"}</td>
                    <th scope="row" className="px-4 py-3 font-medium">{r.display_name}{r.dropped ? " (drop)" : ""}</th>
                    <td className="tabular px-4 py-3 text-right">{r.wins}-{r.draws}-{r.losses}</td>
                    <td className="tabular px-4 py-3 text-right font-semibold text-accent">{r.match_points ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Sin resultados publicados">Los resultados se publicarán tras la jornada.</EmptyState>
        )}
      </section>

      <section aria-labelledby="mazos">
        <h2 id="mazos" className="mb-3 text-2xl">Mazos</h2>
        {decks.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">{decks.map((d) => (<DecklistCard key={d.id} deck={d} />))}</div>
        ) : (
          <EmptyState title="Sin mazos publicados">Las listas se publican con autorización del jugador.</EmptyState>
        )}
      </section>
    </div>
  );
}
