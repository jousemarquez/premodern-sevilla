import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ProvisionalNotice } from "@/components/ProvisionalNotice";

export const metadata: Metadata = { title: "Política de privacidad", robots: { index: false } };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Política de privacidad" />
      <ProvisionalNotice>Texto legal pendiente de redacción y revisión legal. No es válido para su publicación.</ProvisionalNotice>
    </div>
  );
}
