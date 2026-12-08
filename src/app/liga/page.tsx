import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState";
import { EventCard } from "@/components/EventCard";
import { PageHeader } from "@/components/PageHeader";
import { deriveEventStatus, getActiveSeason, getEventSpots, listEvents } from "@/lib/data/public";

export const metadata: Metadata = { title: "Liga y calendario", description: "Temporada activa, calendario de jornadas e inscripciones." };
export const revalidate = 300;

export default async function LigaPage() {
  const season = await getActiveSeason();
  const events = season ? await listEvents(season.id) : [];
  const spots = await Promise.all(events.map((e) => (e.registration_status === "open" ? getEventSpots(e.id) : Promise.resolve(null))));
  const anyOpen = events.some((e, i) => deriveEventStatus(e, spots[i] ?? null) === "registration_open");

  return (
    <div className="space-y-10">
      <PageHeader title="Liga y calendario" intro={season ? `${season.name}${season.description ? ` — ${season.description}` : ""}` : "Temporada activa, jornadas, sedes, formato y plazas."} />
      <section aria-labelledby="calendario">
        <h2 id="calendario" className="mb-3 text-2xl">Calendario</h2>
        {events.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {events.map((e, i) => {
              const s = spots[i] ?? null;
              const label = s && s.capacity !== null ? `${Math.min(s.taken, s.capacity)} / ${s.capacity}` : e.capacity ? `${e.capacity} plazas` : null;
              return <EventCard key={e.id} event={e} status={deriveEventStatus(e, s)} spotsLabel={label} />;
            })}
          </div>
        ) : (
          <EmptyState title="Calendario pendiente de publicación">
            No hay temporada activa ni jornadas publicadas. Las fechas, sedes y formato los aportará la organización.
          </EmptyState>
        )}
      </section>
      <section id="inscripcion" aria-labelledby="inscripcion-titulo" className="scroll-mt-6">
        <h2 id="inscripcion-titulo" className="mb-3 text-2xl">Inscripción</h2>
        <EmptyState title={anyOpen ? "Hay inscripciones abiertas" : "Inscripciones cerradas por ahora"}>
          {anyOpen
            ? "El formulario de inscripción online todavía no está activo en esta versión. Consulta el contacto de la organización en el pie de página."
            : "El formulario de inscripción por jornada se activará cuando exista una jornada con inscripción abierta."}
          <span className="mt-3 block">
            <button type="button" disabled className="cursor-not-allowed rounded-md border border-[#7b6a44] px-4 py-2 text-[#4a4130] not-italic">Inscribirme (no disponible)</button>
          </span>
        </EmptyState>
      </section>
    </div>
  );
}
