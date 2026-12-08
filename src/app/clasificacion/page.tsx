import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StandingsExplorer } from "@/components/StandingsExplorer";
import { getActiveSeason, getPublishedStandings } from "@/lib/data/public";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Clasificación", description: "Clasificación acumulada de la liga." };
export const revalidate = 300;

export default async function ClasificacionPage() {
  const season = await getActiveSeason();
  const standings = season ? await getPublishedStandings(season.id) : null;
  return (
    <div className="space-y-10">
      <PageHeader title="Clasificación" intro={season ? `${season.name} — acumulada por jornada.` : "Clasificación acumulada por temporada, con desglose por jornada."} />
      {standings ? (
        <>
          <StandingsExplorer rows={standings.data.rows} />
          <p className="text-sm text-muted">Última actualización: {formatDate(standings.calculatedAt)} · Reglas: versión {standings.rulesetVersion}</p>
          {standings.data.explanation ? (
            <section aria-labelledby="como-se-calcula" className="rounded-lg border border-border bg-surface p-5">
              <h2 id="como-se-calcula" className="text-xl">Cómo se calcula</h2>
              <p className="mt-2 max-w-prose whitespace-pre-line text-muted">{standings.data.explanation}</p>
            </section>
          ) : null}
        </>
      ) : (
        <EmptyState title="Clasificación pendiente de publicación">
          La organización aún no ha aprobado el sistema de puntuación ni publicado resultados. No se muestran clasificaciones de ejemplo.
        </EmptyState>
      )}
    </div>
  );
}
