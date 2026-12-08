import Link from "next/link";
import { EventCard } from "./EventCard";
import type { EventRow } from "@/types/database";
import type { EventStatus } from "@/types/status";

export function NextEventCard({ event, status }: { event: EventRow; status: EventStatus | null }) {
  return (
    <div className="space-y-3">
      <EventCard event={event} status={status} />
      <Link href={`/jornadas/${event.slug}`} className="inline-block rounded-md border border-accent px-4 py-2 text-sm font-medium text-accent hover:bg-accent hover:text-background">
        Ver detalle de la jornada
      </Link>
    </div>
  );
}
