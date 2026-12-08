import { countCards, toMtgoText } from "@/lib/decklist";
import { CopyButton } from "./CopyButton";
import type { Decklist } from "@/types/database";

function Section({ title, entries }: { title: string; entries: Decklist["mainboard"] }) {
  if (entries.length === 0) return null;
  return (
    <div>
      <h4 className="mb-1 text-sm font-semibold text-accent">{title} ({countCards(entries)})</h4>
      <ul className="tabular text-sm">
        {entries.map((e) => (<li key={e.name}><span className="inline-block w-6 text-muted">{e.quantity}</span>{e.name}</li>))}
      </ul>
    </div>
  );
}

export function DecklistCard({ deck, eventName }: { deck: Decklist; eventName?: string | null }) {
  return (
    <article className="rounded-lg border border-border bg-surface p-5">
      <header>
        <h3 className="text-xl">{deck.deck_name ?? "Mazo sin nombre"}</h3>
        <p className="mt-1 text-sm text-muted">
          {deck.player_display_name}{deck.archetype ? ` · ${deck.archetype}` : ""}{eventName ? ` · ${eventName}` : ""}
        </p>
      </header>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium text-accent">Ver lista</summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Section title="Mainboard" entries={deck.mainboard} />
          <Section title="Sideboard" entries={deck.sideboard} />
        </div>
        <div className="mt-4"><CopyButton text={toMtgoText(deck.mainboard, deck.sideboard)} label="Copiar (formato MTGO)" /></div>
      </details>
    </article>
  );
}
