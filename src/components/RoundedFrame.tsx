import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

type Props = {
  className?: string
  /** rayon des coins en px */
  radius?: number
  /** true : le contour se dessine quand le cadre entre à l'écran (sinon : au chargement) */
  onScroll?: boolean
  /** délai avant le dessin, en secondes */
  delay?: number
}

/**
 * Cadre aux coins arrondis dont le contour se « dessine ».
 * Le SVG prend la taille réelle de son conteneur (rayon constant quelle que soit la taille) ;
 * pathLength=1 permet d'animer stroke-dashoffset de 1 à 0.
 */
export default function RoundedFrame({ className = '', radius = 40, onScroll = false, delay = 0 }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const rect = useRef<SVGRectElement>(null)
  const [size, setSize] = useState({ w: 380, h: 300 })

  useLayoutEffect(() => {
    const el = svg.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width && height) setSize({ w: width, h: height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        rect.current,
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 1.2,
          delay,
          ease: 'power2.inOut',
          scrollTrigger: onScroll ? { trigger: svg.current, start: 'top 85%', once: true } : undefined,
        },
      )
    })
    return () => mm.revert()
  })

  return (
    <svg
      ref={svg}
      className={className}
      viewBox={`0 0 ${size.w} ${size.h}`}
      fill="none"
      aria-hidden="true"
    >
      <rect
        ref={rect}
        x="1"
        y="1"
        width={Math.max(size.w - 2, 0)}
        height={Math.max(size.h - 2, 0)}
        rx={radius}
        stroke="#111111"
        strokeWidth="2"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset="0"
      />
    </svg>
  )
}
