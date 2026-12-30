import { lazy, Suspense, useState } from 'react'
import HeroTitle from './HeroTitle'
import RoundedFrame from './RoundedFrame'
import { LaptopFallback } from './LaptopFallback'

// Three.js est chargé à part pour que le texte s'affiche sans attendre la 3D.
const LaptopScene = lazy(() => import('./LaptopScene'))

export default function Hero() {
  // Référence temporelle commune : le PC arrive ~0.6 s après le début de l'anim du texte.
  const [startAt] = useState(() => performance.now())

  return (
    <section
      id="home"
      className="relative flex min-h-svh items-center overflow-hidden bg-white md:h-svh"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-y-44 px-6 pt-20 pb-36 md:grid-cols-[45fr_55fr] md:gap-y-0 md:px-10 md:py-0">
        {/* Gauche : texte */}
        {/* z-10 : le texte reste toujours au-dessus du PC */}
        <div className="relative z-10 flex justify-center">
          <HeroTitle />
        </div>

        {/* Droite : cadre + PC portable qui déborde */}
        <div className="flex justify-center">
          <div className="relative aspect-[380/300] w-[min(380px,78vw)] md:w-[min(380px,30vw)]">
            <RoundedFrame className="absolute inset-0 h-full w-full" />

            {/* Le Canvas est plus grand que le cadre : le PC peut en sortir (effet pop-out). */}
            <div className="pointer-events-none absolute -inset-x-[35%] -top-full -bottom-[45%]">
              <Suspense fallback={<LaptopFallback />}>
                <LaptopScene startAt={startAt} />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
