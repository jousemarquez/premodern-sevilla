import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { EmptyState } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { mainNav, siteConfig } from "@/lib/site";
import { statusMeta } from "@/lib/status";

describe("site config", () => {
  it("no inventa datos de contacto", () => {
    expect(siteConfig.contact.email).toBeNull();
    expect(siteConfig.contact.venue).toBeNull();
  });
  it("la navegación apunta a rutas únicas", () => {
    const hrefs = mainNav.map((i) => i.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});

describe("componentes", () => {
  it("StatusBadge muestra texto, no solo color", () => {
    render(<StatusBadge status="registration_open" />);
    expect(screen.getByText("Inscripción abierta")).toBeInTheDocument();
  });
  it("todos los estados tienen etiqueta", () => {
    for (const meta of Object.values(statusMeta)) expect(meta.label.length).toBeGreaterThan(0);
  });
  it("EmptyState renderiza título y contenido", () => {
    render(<EmptyState title="Vacío">Sin datos</EmptyState>);
    expect(screen.getByRole("heading", { name: "Vacío" })).toBeInTheDocument();
    expect(screen.getByText("Sin datos")).toBeInTheDocument();
  });
});
