import type { MetadataRoute } from "next";
import { getActiveSeason, listArchivedSeasons, listEvents } from "@/lib/data/public";
import { siteConfig } from "@/lib/site";

export const revalidate = 3600;
const routes = ["", "/liga", "/clasificacion", "/mazos", "/temporadas", "/bases", "/sobre-la-liga"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = routes.map((r) => ({ url: `${siteConfig.url}${r}` }));
  try {
    const active = await getActiveSeason();
    const archived = await listArchivedSeasons();
    const events = active ? await listEvents(active.id) : [];
    return [
      ...base,
      ...archived.map((s) => ({ url: `${siteConfig.url}/temporadas/${s.slug}` })),
      ...events.map((e) => ({ url: `${siteConfig.url}/jornadas/${e.slug}` })),
    ];
  } catch {
    return base; // si la base de datos no responde, el sitemap básico sigue funcionando
  }
}
