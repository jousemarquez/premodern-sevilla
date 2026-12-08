import { notFound } from "next/navigation";

// Perfil público opcional: se activará en una fase posterior.
export default async function JugadorPage({ params }: { params: Promise<{ slug: string }> }) {
  await params;
  notFound();
}
