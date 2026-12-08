import Link from "next/link";
import { siteConfig } from "@/lib/site";

/** Logotipo tipográfico provisional. Sustituible cuando la organización aporte sus activos. */
export function Logo() {
  return (
    <Link href="/" className="group flex flex-col leading-none" aria-label={`${siteConfig.name} — inicio`}>
      <span className="font-serif text-lg tracking-wide text-foreground group-hover:text-accent">Liga Sevillana</span>
      <span className="mt-1 text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-accent">de Premodern</span>
    </Link>
  );
}
