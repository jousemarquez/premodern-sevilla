"use client";

import { useState } from "react";

export function CopyButton({ text, label = "Copiar lista" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "ok" | "error">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("ok");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 2500);
  }
  return (
    <>
      <button type="button" onClick={copy} className="rounded-md border border-accent px-3 py-1.5 text-sm font-medium text-accent hover:bg-accent hover:text-background">
        {label}
      </button>
      <span role="status" className="ml-2 text-sm text-muted">
        {state === "ok" ? "Copiada" : state === "error" ? "No se pudo copiar" : ""}
      </span>
    </>
  );
}
