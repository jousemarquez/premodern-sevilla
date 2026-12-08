import Link from "next/link";
import { siteConfig } from "@/lib/site";

/** Logotipo tipográfico provisional con emblema geométrico propio. Sustituible cuando la organización aporte sus activos. */
export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3 leading-none" aria-label={`${siteConfig.name} — inicio`}>
      <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" className="shrink-0">
        <path d="M16 2 L29 16 L16 30 L3 16 Z" fill="#191610" stroke="#d6a553" strokeWidth="1.6" />
        <path d="M16 8 L23 16 L16 24 L9 16 Z" fill="none" stroke="#f0cf8a" strokeWidth="1" />
        <circle cx="16" cy="16" r="2.6" fill="#d6a553" />
      </svg>
      <span className="flex flex-col">
        <span className="card-title whitespace-nowrap text-lg group-hover:text-accent">Liga Sevillana</span>
        <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-accent">de Premodern</span>
      </span>
    </Link>
  );
}
