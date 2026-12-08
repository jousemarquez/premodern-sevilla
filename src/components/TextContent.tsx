/** Renderiza texto de páginas editables como párrafos de texto plano (React escapa todo el contenido). */
export function TextContent({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="max-w-prose space-y-4 text-foreground">
      {blocks.map((b, i) => (<p key={i} className="whitespace-pre-line">{b}</p>))}
    </div>
  );
}
