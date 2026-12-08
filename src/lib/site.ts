/**
 * Configuración editable del sitio.
 * Todo valor marcado como `null` es un dato PENDIENTE que debe aportar la organización.
 * No inventar datos: si es null, la interfaz muestra un placeholder explícito.
 */
export const siteConfig = {
  name: "Liga Sevillana de Premodern",
  shortName: "Premodern Sevilla",
  tagline: "Magic clásico, competición local.",
  description:
    "Web de la Liga Sevillana de Premodern: temporadas, calendario, clasificación, resultados y mazos del formato Premodern en Sevilla.",
  // Dominio pendiente de aprobación por la organización.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contact: {
    email: null as string | null,
    discord: null as string | null,
    social: null as string | null,
    venue: null as string | null,
  },
} as const;

export type NavItem = { href: string; label: string };

export const mainNav: NavItem[] = [
  { href: "/liga", label: "Liga" },
  { href: "/clasificacion", label: "Clasificación" },
  { href: "/mazos", label: "Mazos" },
  { href: "/temporadas", label: "Temporadas" },
  { href: "/bases", label: "Bases" },
  { href: "/sobre-la-liga", label: "Sobre la liga" },
];

export const legalNav: NavItem[] = [
  { href: "/privacidad", label: "Privacidad" },
  { href: "/cookies", label: "Cookies" },
  { href: "/aviso-legal", label: "Aviso legal" },
];
