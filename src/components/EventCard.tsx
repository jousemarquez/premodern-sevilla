import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import type { EventRow } from "@/types/database";
import type { EventStatus } from "@/types/status";
import { InfoRow } from "./InfoIcons";
import { StatusBadge } from "./StatusBadge";

const typeLabel: Record<EventRow["event_type"], string> = { league: "Liga", open: "Open", final: "Final", special: "Especial" };
const euro = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export function EventCard({ event, status, spotsLabel }: { event: EventRow; status: EventStatus | null; spotsLabel?: string | null }) {
  return (
    <article className="card-frame card-hover p-3">
      <header className="title-bar">
        <h3 className="card-title text-lg">
          <Link href={`/jornadas/${event.slug}`} className="hover:text-[#f0cf8a]">
            {event.event_number ? `J${event.event_number} · ` : ""}{event.name}
          </Link>
        </h3>
        {status ? <StatusBadge status={status} /> : null}
      </header>
      <p className="type-line mt-2"><span>Jornada — {typeLabel[event.event_type]}</span></p>
      <dl className="info-panel mt-3 grid gap-3 px-4 py-3">
        <InfoRow icon="calendar" label="Fecha">{formatDateTime(event.starts_at)}</InfoRow>
        <InfoRow icon="pin" label="Sede">
          {event.venue_name ?? "Por confirmar"}{event.venue_address ? ` · ${event.venue_address}` : ""}
        </InfoRow>
        {event.entry_fee !== null ? <InfoRow icon="coins" label="Inscripción">{euro.format(event.entry_fee)}</InfoRow> : null}
        {event.format_details ? <InfoRow icon="swords" label="Formato">{event.format_details}</InfoRow> : null}
        {spotsLabel ? <InfoRow icon="seats" label="Plazas">{spotsLabel}</InfoRow> : null}
      </dl>
    </article>
  );
}
