import { countCards, toMtgoText } from "@/lib/decklist";
import { CopyButton } from "./CopyButton";
import type { Decklist } from "@/types/database";

function Section({ title, entries }: { title: string; entries: Decklist["mainboard"] }) {
  if (entries.length === 0) return null;
  return (
    <div>
      <h4 className="mb-1 text-sm font-bold uppercase tracking-wide text-[#6b3f12]">{title} ({countCards(entries)})</h4>
      <ul className="tabular text-sm">
        {entries.map((e) => (<li key={e.name}><span className="inline-block w-6 font-semibold">{e.quantity}</span>{e.name}</li>))}
      </ul>
    </div>
  );
}

export function DecklistCard({ deck, eventName }: { deck: Decklist; eventName?: string | null }) {
  return (
    <article className="card-frame p-3">
      <header className="title-bar">
        <h3 className="card-title text-lg">{deck.deck_name ?? "Mazo sin nombre"}</h3>
      </header>
      <p className="type-line mt-2">
        <span>Mazo{deck.archetype ? ` — ${deck.archetype}` : ""}</span>
        <span>{deck.player_display_name}{eventName ? ` · ${eventName}` : ""}</span>
      </p>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-medium text-accent">Ver lista</summary>
        <div className="rules-box mt-3 grid gap-4 px-4 py-3 sm:grid-cols-2">
          <Section title="Mainboard" entries={deck.mainboard} />
          <Section title="Sideboard" entries={deck.sideboard} />
        </div>
        <div className="mt-3"><CopyButton text={toMtgoText(deck.mainboard, deck.sideboard)} label="Copiar (formato MTGO)" /></div>
      </details>
    </article>
  );
}
