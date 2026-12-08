import type { Metadata } from "next";
import { DecklistCard } from "@/components/DecklistCard";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { listDecklists } from "@/lib/data/public";

export const metadata: Metadata = { title: "Mazos", description: "Archivo de decklists de las jornadas." };
export const revalidate = 300;

export default async function MazosPage() {
  const decks = await listDecklists();
  return (
    <div className="space-y-10">
      <PageHeader title="Mazos" intro="Archivo de decklists por jornada. Cada lista se puede copiar en formato texto compatible con MTGO." />
      {decks.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">{decks.map((d) => (<DecklistCard key={d.id} deck={d} eventName={d.event_name} />))}</div>
      ) : (
        <EmptyState title="Aún no hay mazos publicados">
          Las listas se publicarán con autorización del jugador. Podrás copiarlas y exportarlas en formato texto compatible con MTGO.
        </EmptyState>
      )}
    </div>
  );
}
