"use client";

import { useState } from "react";
import type { StandingsData } from "@/lib/standings";
import { StandingsTable } from "./StandingsTable";

export function StandingsExplorer({ rows }: { rows: StandingsData["rows"] }) {
  const [query, setQuery] = useState("");
  return (
    <div className="space-y-4">
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Buscar jugador</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full max-w-sm rounded-md border border-border bg-surface px-3 py-2"
          placeholder="Nombre…"
        />
      </label>
      <StandingsTable rows={rows} query={query} />
    </div>
  );
}
