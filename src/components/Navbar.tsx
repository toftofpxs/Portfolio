import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

gsap.registerPlugin(useGSAP)

/* ---------- Icônes (traits, 24×24) ---------- */

const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

const icons = {
  home: (
    <Icon>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9v11h5v-6h4v6h5V9" />
    </Icon>
  ),
  projects: (
    <Icon>
      <rect x="2.5" y="4" width="19" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" />
      <path d="m9.5 9-2 1.5 2 1.5M14.5 9l2 1.5-2 1.5" />
    </Icon>
  ),
  about: (
    <Icon>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </Icon>
  ),
  contact: (
    <Icon>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </Icon>
  ),
}

type ItemId = keyof typeof icons

const ITEMS: { id: ItemId; label: string; href: string }[] = [
  { id: 'home', label: 'Accueil', href: '#home' },
  { id: 'projects', label: 'Projets', href: '#projets' },
  { id: 'about', label: 'À propos', href: '#a-propos' },
  { id: 'contact', label: 'Contact', href: '#contact' },
]

/* ---------- Géométrie de la barre ---------- */

const BAR_H = 64 // hauteur de la barre
const BUMP_H = 26 // hauteur de la bosse sous la bulle
const BUMP_HALF = 72 // demi-largeur de la bosse
const RADIUS = 22 // coins arrondis
const PAD_X = 18 // marge intérieure : les centres des onglets
const TOTAL_H = BAR_H + BUMP_H

/** Barre blanche avec une bosse douce centrée en cx. */
function barPath(w: number, cx: number) {
  const y0 = BUMP_H
  const h = TOTAL_H
  const r = RADIUS
  // la bosse reste entre les coins arrondis
  const c = Math.min(Math.max(cx, r + BUMP_HALF * 0.6), w - r - BUMP_HALF * 0.6)
  const left = Math.max(c - BUMP_HALF, r)
  const right = Math.min(c + BUMP_HALF, w - r)
  const k = BUMP_HALF * 0.55 // tension des courbes
  return [
    `M0 ${y0 + r}`,
    `Q0 ${y0} ${r} ${y0}`,
    `L${left} ${y0}`,
    `C${left + k} ${y0} ${c - k} 0 ${c} 0`,
    `C${c + k} 0 ${right - k} ${y0} ${right} ${y0}`,
    `L${w - r} ${y0}`,
    `Q${w} ${y0} ${w} ${y0 + r}`,
    `L${w} ${h - r}`,
    `Q${w} ${h} ${w - r} ${h}`,
    `L${r} ${h}`,
    `Q0 ${h} 0 ${h - r}`,
    'Z',
  ].join(' ')
}

const centerOf = (index: number, w: number) =>
  PAD_X + ((index + 0.5) * (w - PAD_X * 2)) / ITEMS.length

/* ---------- Composant ---------- */

export default function Navbar() {
  const reducedMotion = usePrefersReducedMotion()
  const nav = useRef<HTMLElement>(null)
  const path = useRef<SVGPathElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState(0)
  /** position courante de la bulle, interpolée par GSAP */
  const pos = useRef({ x: 0 })

  const draw = useCallback((w: number, x: number) => {
    path.current?.setAttribute('d', barPath(w, x))
    if (bubble.current) bubble.current.style.transform = `translateX(${x}px) translateX(-50%)`
  }, [])

  // Largeur responsive de la barre.
  useLayoutEffect(() => {
    const el = nav.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Au redimensionnement : on replace la bulle sans animation.
  useLayoutEffect(() => {
    if (!width) return
    pos.current.x = centerOf(active, width)
    draw(width, pos.current.x)
    // (le changement d'onglet, lui, est animé dans l'effet suivant)
  }, [width, draw])

  // Changement d'onglet : la bosse et la bulle glissent ensemble, la bulle fait un petit « pop ».
  useGSAP(
    () => {
      if (!width) return
      const target = centerOf(active, width)
      if (reducedMotion) {
        pos.current.x = target
        draw(width, target)
        return
      }
      gsap.to(pos.current, {
        x: target,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: true,
        onUpdate: () => draw(width, pos.current.x),
      })
      gsap.fromTo(
        bubble.current?.firstElementChild ?? null,
        { scale: 0.7 },
        { scale: 1, duration: 0.5, ease: 'back.out(2.2)', overwrite: true },
      )
    },
    { dependencies: [active], scope: nav },
  )

  // Entrée de la barre : elle remonte depuis le bas après l'animation du hero.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(nav.current, { yPercent: 160, duration: 0.9, delay: 1.4, ease: 'power4.out' })
      })
      return () => mm.revert()
    },
    { scope: nav },
  )

  // Suivi du défilement : l'onglet actif suit la section visible.
  useEffect(() => {
    const sections = ITEMS.map((item) => document.querySelector(item.href))
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = sections.indexOf(entry.target)
          if (index >= 0) setActive(index)
        }
      },
      // active la section qui traverse le milieu de l'écran (fonctionne aussi pour les sections plus hautes que l'écran)
      { rootMargin: '-50% 0px -50% 0px', threshold: 0 },
    )
    sections.forEach((s) => s && observer.observe(s))
    return () => observer.disconnect()
  }, [])

  const onSelect = (index: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setActive(index)
    const target = document.querySelector(ITEMS[index].href)
    target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
    history.replaceState(null, '', ITEMS[index].href)
  }

  return (
    <nav
      ref={nav}
      aria-label="Navigation principale"
      className="fixed bottom-4 left-1/2 z-50 w-[min(400px,calc(100vw-24px))] -translate-x-1/2"
      style={{ height: TOTAL_H }}
    >
      {/* Fond : barre blanche + bosse, ombre douce */}
      <svg
        className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_10px_24px_rgba(0,0,0,0.12)]"
        viewBox={`0 0 ${width || 1} ${TOTAL_H}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path ref={path} fill="#ffffff" stroke="#ececec" strokeWidth="1" />
      </svg>

      {/* Bulle de l'onglet actif, qui dépasse au-dessus de la barre */}
      <div
        ref={bubble}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 -top-[22px]"
      >
        <div className="grid h-[54px] w-[54px] place-items-center rounded-full bg-ink text-white shadow-[0_8px_20px_rgba(43,43,43,0.35)] ring-[5px] ring-white">
          {icons[ITEMS[active].id]}
        </div>
      </div>

      {/* Onglets */}
      <ul
        className="absolute inset-x-0 bottom-0 grid grid-cols-4"
        style={{ height: BAR_H, paddingInline: PAD_X }}
      >
        {ITEMS.map((item, i) => {
          const isActive = i === active
          return (
            <li key={item.id} className="flex">
              <a
                href={item.href}
                onClick={onSelect(i)}
                aria-current={isActive ? 'page' : undefined}
                className="group flex w-full flex-col items-center justify-end gap-1 pb-2.5 outline-none focus-visible:[&>span:last-child]:underline"
              >
                {/* l'icône du bas s'efface quand elle est dans la bulle */}
                <span
                  className={`transition-all duration-300 ${
                    isActive
                      ? 'translate-y-2 opacity-0'
                      : 'text-neutral-400 group-hover:text-ink'
                  }`}
                >
                  {icons[item.id]}
                </span>
                <span
                  className={`font-sans text-[11px] tracking-wide transition-colors ${
                    isActive ? 'font-bold text-ink' : 'font-medium text-neutral-400 group-hover:text-ink'
                  }`}
                >
                  {item.label}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
