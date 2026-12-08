import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { listArchivedSeasons } from "@/lib/data/public";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Temporadas", description: "Archivo histórico de temporadas." };
export const revalidate = 300;

export default async function TemporadasPage() {
  const seasons = await listArchivedSeasons();
  return (
    <div className="space-y-10">
      <PageHeader title="Temporadas" intro="Archivo histórico con clasificación final y jornadas." />
      {seasons.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {seasons.map((s) => (
            <li key={s.id} className="rounded-lg border border-border bg-surface p-5">
              <h2 className="text-xl"><Link href={`/temporadas/${s.slug}`} className="hover:text-accent">{s.name}</Link></h2>
              <p className="mt-1 text-sm text-muted">{formatDate(s.start_date)} – {formatDate(s.end_date)}</p>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Sin temporadas archivadas">Cuando finalice la primera temporada aparecerá aquí su resumen.</EmptyState>
      )}
    </div>
  );
}
