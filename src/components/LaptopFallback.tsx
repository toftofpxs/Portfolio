/** Indicateur de chargement discret, en position absolue : n'affecte pas le layout. */
export function LaptopFallback() {
  return (
    <div role="status" className="pointer-events-none absolute inset-0 grid place-items-center">
      <span className="h-2 w-2 animate-ping rounded-full bg-neutral-400 motion-reduce:animate-none" />
      <span className="sr-only">Chargement du modèle 3D…</span>
    </div>
  )
}
