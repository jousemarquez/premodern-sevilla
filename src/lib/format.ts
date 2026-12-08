const TZ = "Europe/Madrid";

export function formatDateTime(iso: string | null): string {
  if (!iso) return "Fecha por confirmar";
  return new Intl.DateTimeFormat("es-ES", { dateStyle: "full", timeStyle: "short", timeZone: TZ }).format(new Date(iso));
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: TZ }).format(new Date(iso));
}
