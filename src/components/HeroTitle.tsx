import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

// Pendant le chargement de la 3D le thread principal peut être bloqué plusieurs centaines de ms.
// Par défaut GSAP « ralentit le temps » dans ce cas, et le texte pouvait rester caché.
// Sans lissage, les animations suivent l'horloge réelle : le texte est visible à temps quoi qu'il arrive.
gsap.ticker.lagSmoothing(0)

/** Conteneur de ligne : masque la ligne pendant qu'elle monte depuis le bas. */
const lineMask = 'block overflow-hidden'

export default function HeroTitle() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Uniquement si l'utilisateur accepte les animations :
      // sinon rien n'est touché et tout reste à sa place.
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const lines = gsap.utils.toArray<HTMLElement>('[data-line]')
        const dot = root.current?.querySelector('[data-dot]')

        gsap.set(lines, { yPercent: 110 })
        if (dot) gsap.set(dot, { scale: 0, transformOrigin: '50% 85%' })

        const tl = gsap.timeline({ defaults: { duration: 1, ease: 'power4.out' } })
        tl.to(lines, { yPercent: 0, stagger: 0.15 })
        if (dot) {
          tl.to(dot, { scale: 1, duration: 0.6, ease: 'back.out(2.5)' }, '-=0.35')
        }
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} className="text-ink">
      <div className={lineMask}>
        <p
          data-line
          className="block font-sans text-sm font-bold uppercase tracking-[0.02em] will-change-transform"
        >
          Portfolio
        </p>
      </div>

      <h1
        aria-label="Nassim Mezoughi"
        className="mt-3 font-display uppercase leading-[0.85] text-[clamp(4rem,9vw,8rem)] tracking-[-0.005em]"
      >
        {/* pb évite que le masque ne rogne le bas des lettres (line-height < 1) */}
        <span aria-hidden="true" className={`${lineMask} pb-[0.04em]`}>
          <span data-line className="block will-change-transform">
            Nassim
          </span>
        </span>
        <span aria-hidden="true" className={`${lineMask} -mt-[0.04em] pb-[0.04em]`}>
          <span data-line className="block will-change-transform">
            Mezoughi
            <span data-dot className="inline-block">
              .
            </span>
          </span>
        </span>
      </h1>
    </div>
  )
}
