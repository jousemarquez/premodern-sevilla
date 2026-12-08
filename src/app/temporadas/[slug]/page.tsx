import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/EmptyState";
import { EventCard } from "@/components/EventCard";
import { PageHeader } from "@/components/PageHeader";
import { StandingsTable } from "@/components/StandingsTable";
import { deriveEventStatus, getPublishedStandings, getSeasonBySlug, listEvents } from "@/lib/data/public";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const season = await getSeasonBySlug(slug);
  return season ? { title: season.name, description: `Temporada ${season.name}: clasificación y jornadas.` } : { title: "Temporada" };
}

export default async function TemporadaPage({ params }: Props) {
  const { slug } = await params;
  const season = await getSeasonBySlug(slug);
  if (!season) notFound();
  const [events, standings] = await Promise.all([listEvents(season.id), getPublishedStandings(season.id)]);
  return (
    <div className="space-y-10">
      <PageHeader title={season.name} intro={season.description ?? undefined} />
      <section aria-labelledby="clasif">
        <h2 id="clasif" className="mb-3 text-2xl">Clasificación</h2>
        {standings ? <StandingsTable rows={standings.data.rows} /> : <EmptyState title="Clasificación no publicada">Esta temporada no tiene una clasificación publicada.</EmptyState>}
      </section>
      <section aria-labelledby="jornadas">
        <h2 id="jornadas" className="mb-3 text-2xl">Jornadas</h2>
        {events.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">{events.map((e) => (<EventCard key={e.id} event={e} status={deriveEventStatus(e, null)} />))}</div>
        ) : (
          <EmptyState title="Sin jornadas publicadas">No hay jornadas públicas en esta temporada.</EmptyState>
        )}
      </section>
    </div>
  );
}
