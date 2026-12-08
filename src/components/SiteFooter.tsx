import Link from "next/link";
import { Ornament } from "./Ornament";
import { legalNav, mainNav, siteConfig } from "@/lib/site";

export function SiteFooter() {
  const { contact } = siteConfig;
  return (
    <footer className="mt-16 bg-surface">
      <Ornament className="mx-auto max-w-[1240px] px-4 pt-6 sm:px-6" />
      <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-serif text-lg">{siteConfig.name}</p>
          <p className="mt-2 text-sm text-muted">{siteConfig.tagline}</p>
          <p className="mt-4 text-xs text-muted">
            Comunidad independiente. Magic: The Gathering es marca de Wizards of the Coast; este sitio no está afiliado ni respaldado por ellos.
          </p>
        </div>
        <nav aria-label="Secciones">
          <p className="text-sm font-semibold text-accent">Secciones</p>
          <ul className="mt-2 space-y-1 text-sm">
            {mainNav.map((i) => (
              <li key={i.href}><Link href={i.href} className="hover:text-accent">{i.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="text-sm font-semibold text-accent">Contacto</p>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            <li>Email: {contact.email ?? "pendiente de la organización"}</li>
            <li>Comunidad: {contact.discord ?? "pendiente de la organización"}</li>
            <li>Redes: {contact.social ?? "pendiente de la organización"}</li>
          </ul>
          <nav aria-label="Legal" className="mt-4">
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {legalNav.map((i) => (
                <li key={i.href}><Link href={i.href} className="hover:text-accent">{i.label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
