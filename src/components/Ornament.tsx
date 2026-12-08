/** Separador ornamental decorativo (rombo central). */
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`ornament ${className}`}>
      <span>◆</span>
    </div>
  );
}
