import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { TextContent } from "@/components/TextContent";
import { getPage } from "@/lib/data/public";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Bases y normativa", description: "Normativa oficial de la liga." };
export const revalidate = 300;

export default async function BasesPage() {
  const page = await getPage("bases");
  return (
    <div className="space-y-10">
      <PageHeader title={page?.title ?? "Bases y normativa"} intro={page ? `Última actualización: ${formatDate(page.updated_at)}` : "Normativa oficial, con fecha de vigencia y versión."} />
      {page ? (
        <TextContent text={page.content} />
      ) : (
        <EmptyState title="Bases pendientes de publicación">
          La organización debe aportar y aprobar la normativa. Hasta entonces no se muestra ninguna regla como oficial.
        </EmptyState>
      )}
    </div>
  );
}
