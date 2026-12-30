import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import RoundedFrame from './RoundedFrame'
import ProjectVisual from './ProjectVisual'
import { projects, type Project } from '../data/projects'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const lineMask = 'block overflow-hidden'

export default function Projects() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Titre : même révélation de ligne que le hero, déclenchée au scroll.
        gsap.from('[data-line]', {
          yPercent: 110,
          duration: 1,
          ease: 'power4.out',
          stagger: 0.15,
          scrollTrigger: { trigger: '[data-heading]', start: 'top 80%', once: true },
        })
        gsap.from('[data-dot]', {
          scale: 0,
          transformOrigin: '50% 85%',
          duration: 0.6,
          delay: 0.55,
          ease: 'back.out(2.5)',
          scrollTrigger: { trigger: '[data-heading]', start: 'top 80%', once: true },
        })
        gsap.from('[data-intro]', {
          y: 30,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-heading]', start: 'top 80%', once: true },
        })

        // Cartes : l'illustration remonte et se dézoome, le texte suit.
        gsap.utils.toArray<HTMLElement>('[data-card]').forEach((card) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: card, start: 'top 85%', once: true },
          })
          tl.from(card.querySelector('[data-visual]'), {
            yPercent: 12,
            scale: 1.08,
            opacity: 0,
            duration: 1.2,
            ease: 'power3.out',
          }).from(
            card.querySelectorAll('[data-meta]'),
            { y: 40, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' },
            0.3,
          )
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="projets"
      aria-labelledby="projets-title"
      className="relative bg-white px-6 pt-28 pb-44 md:px-10 md:pt-36"
    >
      <div className="mx-auto max-w-7xl">
        {/* En-tête */}
        <header className="grid items-end gap-8 md:grid-cols-[45fr_55fr]">
          <div data-heading className="text-ink">
            <div className={lineMask}>
              <p data-line className="font-sans text-sm font-bold uppercase tracking-[0.02em]">
                Sélection · {String(projects.length).padStart(2, '0')}
              </p>
            </div>
            <h2
              id="projets-title"
              aria-label="Projets"
              className="mt-3 font-display text-[clamp(4rem,9vw,8rem)] uppercase leading-[0.85]"
            >
              <span aria-hidden="true" className={`${lineMask} pb-[0.04em]`}>
                <span data-line className="block">
                  Projets
                  <span data-dot className="inline-block">
                    .
                  </span>
                </span>
              </span>
            </h2>
          </div>
          <p data-intro className="max-w-md font-sans text-base leading-relaxed text-neutral-500 md:justify-self-end md:pb-4">
            Une sélection de sites, d’applications et d’expériences interactives — conçus et développés
            avec le souci du détail, du mouvement et de la performance.
          </p>
        </header>

        {/* Grille : le premier projet est mis en avant sur toute la largeur */}
        <ul className="mt-16 grid gap-x-8 gap-y-20 md:mt-24 md:grid-cols-2">
          {projects.map((project, i) => {
            // pleine largeur : le premier, et le dernier s'il se retrouverait seul sur sa ligne
            const alone = i === projects.length - 1 && (projects.length - 1) % 2 === 1
            const wide = i === 0 || alone
            return (
              <li key={project.title} className={wide ? 'md:col-span-2' : ''}>
                <ProjectCard project={project} index={i} featured={wide} />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function ProjectCard({ project, index, featured }: { project: Project; index: number; featured: boolean }) {
  const number = String(index + 1).padStart(2, '0')

  return (
    <article data-card className="group">
      <a
        href={project.href}
        className="block rounded-[40px] outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4"
      >
        {/* Cadre arrondi + illustration */}
        <div className={`relative ${featured ? 'aspect-[16/10] md:aspect-[21/9]' : 'aspect-[16/11]'}`}>
          <RoundedFrame onScroll className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-3 overflow-hidden rounded-[30px] bg-neutral-100 md:inset-4">
            <div
              data-visual
              className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.04]"
            >
              <ProjectVisual project={project} />
            </div>
          </div>
          {/* Pastille « voir » au survol */}
          <span className="pointer-events-none absolute right-6 top-6 grid h-14 w-14 scale-0 place-items-center rounded-full bg-ink text-white transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-100 group-focus-visible:scale-100">
            <Arrow />
          </span>
        </div>

        {/* Texte */}
        <div className="mt-7 grid gap-4 md:grid-cols-[1fr_auto] md:items-start">
          <div>
            <p data-meta className="font-sans text-sm font-bold uppercase text-ink">
              {number} — {project.category}
            </p>
            <h3
              data-meta
              className="mt-2 font-display uppercase leading-[0.9] text-ink text-[clamp(2.25rem,4.5vw,3.75rem)]"
            >
              {project.title}
            </h3>
            <p data-meta className="mt-3 max-w-lg font-sans text-[15px] leading-relaxed text-neutral-500">
              {project.description}
            </p>
          </div>
          <div data-meta className="flex flex-wrap items-center gap-2 md:max-w-[16rem] md:justify-end">
            <span className="mr-1 font-sans text-sm font-bold text-ink">{project.year}</span>
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-full border-2 border-ink px-3 py-1 font-sans text-[11px] font-bold uppercase tracking-wide text-ink"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <span
          data-meta
          className="mt-5 inline-flex items-center gap-2 font-sans text-sm font-bold uppercase text-ink"
        >
          Voir le projet
          <span className="transition-transform duration-300 group-hover:translate-x-1.5">
            <Arrow />
          </span>
        </span>
      </a>
    </article>
  )
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
