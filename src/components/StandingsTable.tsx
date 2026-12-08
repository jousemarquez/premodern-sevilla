import type { StandingsData } from "@/lib/standings";

export function StandingsTable({ rows, query }: { rows: StandingsData["rows"]; query?: string }) {
  const q = query?.trim().toLowerCase();
  const filtered = q ? rows.filter((r) => r.displayName.toLowerCase().includes(q)) : rows;
  if (filtered.length === 0) return <p className="text-sm text-muted">Ningún jugador coincide con la búsqueda.</p>;
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[480px] text-left text-sm">
        <caption className="sr-only">Clasificación acumulada</caption>
        <thead className="bg-surface-raised text-xs uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="px-4 py-3">Pos.</th>
            <th scope="col" className="px-4 py-3">Jugador</th>
            <th scope="col" className="px-4 py-3 text-right">Puntos</th>
            <th scope="col" className="px-4 py-3">Desglose por jornada</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((r) => (
            <tr key={r.playerId} className="border-t border-border">
              <td className="tabular px-4 py-3 font-semibold">{r.position}</td>
              <th scope="row" className="px-4 py-3 font-medium">{r.displayName}</th>
              <td className="tabular px-4 py-3 text-right font-semibold text-accent">{r.points}</td>
              <td className="px-4 py-3 text-muted">
                {r.events.length === 0 ? "—" : r.events.map((e) => `${e.eventName}: ${e.points ?? "—"}${e.counted === false ? " (no cuenta)" : ""}`).join(" · ")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
