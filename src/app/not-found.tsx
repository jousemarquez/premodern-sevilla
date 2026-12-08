import { EmptyState } from "@/components/EmptyState";

export default function NotFound() {
  return <EmptyState title="Página no encontrada" action={{ href: "/", label: "Volver al inicio" }}>No existe esta página o aún no hay contenido publicado.</EmptyState>;
}
