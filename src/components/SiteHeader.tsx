import Link from "next/link";
import { mainNav } from "@/lib/site";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";

export function SiteHeader() {
  return (
    <header className="relative border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo />
        <nav aria-label="Navegación principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="whitespace-nowrap rounded px-3 py-2 text-sm text-foreground hover:text-accent">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/liga#inscripcion"
            className="hidden rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:brightness-110 sm:inline-block"
          >
            Inscripción
          </Link>
          <MobileNav items={[...mainNav, { href: "/liga#inscripcion", label: "Inscripción" }]} />
        </div>
      </div>
    </header>
  );
}
