import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ProvisionalNotice } from "@/components/ProvisionalNotice";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "Sobre la liga", description: "Presentación de la liga y contacto." };

export default function SobreLaLigaPage() {
  const { contact } = siteConfig;
  return (
    <div className="space-y-8">
      <PageHeader title="Sobre la liga" />
      <ProvisionalNotice />
      <section className="max-w-prose space-y-3 text-muted">
        <p>
          La Liga Sevillana de Premodern es una comunidad y competición local del formato Premodern de Magic: The Gathering. Esta presentación es un marcador
          que la organización sustituirá por su texto definitivo.
        </p>
      </section>
      <section aria-labelledby="contacto">
        <h2 id="contacto" className="mb-3 text-2xl">Contacto</h2>
        <dl className="grid max-w-prose gap-2 text-sm">
          <div><dt className="inline font-semibold">Email: </dt><dd className="inline text-muted">{contact.email ?? "pendiente"}</dd></div>
          <div><dt className="inline font-semibold">Comunidad: </dt><dd className="inline text-muted">{contact.discord ?? "pendiente"}</dd></div>
          <div><dt className="inline font-semibold">Sede habitual: </dt><dd className="inline text-muted">{contact.venue ?? "pendiente"}</dd></div>
        </dl>
      </section>
    </div>
  );
}
