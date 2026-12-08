import type { AppRole } from "@/types/database";

export type Permission =
  | "seasons:write" | "events:write" | "players:write" | "results:write" | "decklists:write"
  | "registrations:read" | "pages:write" | "standings:publish" | "users:manage" | "audit:read";

const matrix: Record<AppRole, readonly Permission[]> = {
  admin: [
    "seasons:write", "events:write", "players:write", "results:write", "decklists:write",
    "registrations:read", "pages:write", "standings:publish", "users:manage", "audit:read",
  ],
  organizer: [
    "seasons:write", "events:write", "players:write", "results:write", "decklists:write",
    "registrations:read", "pages:write", "standings:publish",
  ],
  editor: ["pages:write"],
  player: [],
};

/**
 * Comprobación en servidor (Server Actions / Route Handlers). Es una segunda capa:
 * la autorización real la impone RLS en la base de datos. Nunca confiar en la interfaz.
 */
export function can(role: AppRole | null | undefined, permission: Permission): boolean {
  return role ? matrix[role].includes(permission) : false;
}
