import type { ReactNode } from "react";

type Name = "calendar" | "pin" | "coins" | "swords" | "seats" | "clock";

const paths: Record<Name, ReactNode> = {
  calendar: (<><rect x="4" y="6" width="16" height="14" rx="2" /><path d="M4 11h16M9 3v5M15 3v5" /></>),
  pin: (<><path d="M12 21s6-5.4 6-10.5A6 6 0 0 0 6 10.5C6 15.6 12 21 12 21z" /><circle cx="12" cy="10.5" r="2.2" /></>),
  coins: (<><ellipse cx="12" cy="7" rx="6" ry="2.6" /><path d="M6 7v5c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6V7M6 12v5c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6v-5" /></>),
  swords: (<><path d="M5 19L18 6M14 4l6 0 0 6M19 19L6 6M10 4L4 4 4 10" /></>),
  seats: (<><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /></>),
  clock: (<><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></>),
};

/** Medallón dorado con icono lineal propio. Decorativo (el texto de la fila ya lo describe). */
export function InfoIcon({ name }: { name: Name }) {
  return (
    <span className="medallion" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {paths[name]}
      </svg>
    </span>
  );
}

export function InfoRow({ icon, label, children }: { icon: Name; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <InfoIcon name={icon} />
      <div className="text-sm">
        <dt className="text-[0.7rem] font-semibold uppercase tracking-wider text-accent">{label}</dt>
        <dd className="text-foreground">{children}</dd>
      </div>
    </div>
  );
}
