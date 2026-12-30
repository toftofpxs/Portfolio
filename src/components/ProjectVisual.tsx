import type { Project } from '../data/projects'

/** Petite barre arrondie (ligne de texte stylisée). */
const Bar = ({ w, tone = 'bg-neutral-300', h = 'h-2' }: { w: string; tone?: string; h?: string }) => (
  <span className={`block rounded-full ${h} ${tone}`} style={{ width: w }} />
)

const Dots = () => (
  <span className="flex gap-1.5">
    <span className="h-2 w-2 rounded-full bg-neutral-400" />
    <span className="h-2 w-2 rounded-full bg-neutral-300" />
    <span className="h-2 w-2 rounded-full bg-neutral-200" />
  </span>
)

/** Fenêtre de navigateur : site vitrine. */
function WebVisual() {
  return (
    <div className="absolute inset-x-[8%] top-[12%] bottom-0 rounded-t-2xl border-2 border-b-0 border-ink bg-white shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
      <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3">
        <Dots />
        <span className="ml-2 h-4 w-1/3 rounded-full bg-neutral-100" />
      </div>
      <div className="grid h-[calc(100%-45px)] grid-cols-[1.1fr_1fr] gap-6 p-[5%]">
        <div className="flex flex-col justify-center gap-3">
          <Bar w="40%" tone="bg-neutral-400" h="h-1.5" />
          <span className="font-display text-[clamp(1.5rem,4vw,3.5rem)] leading-[0.85] text-ink uppercase">
            Studio
            <br />
            Nord.
          </span>
          <Bar w="80%" />
          <Bar w="65%" />
          <span className="mt-2 h-7 w-24 rounded-full bg-ink" />
        </div>
        <div className="rounded-xl bg-gradient-to-br from-neutral-200 via-neutral-300 to-neutral-500" />
      </div>
    </div>
  )
}

/** Deux écrans de téléphone : application mobile. */
function MobileVisual() {
  const Phone = ({ className = '', dark = false }: { className?: string; dark?: boolean }) => (
    <div
      className={`absolute aspect-[9/19] w-[24%] rounded-[1.6rem] border-2 border-ink p-2 shadow-[0_20px_50px_rgba(0,0,0,0.12)] ${
        dark ? 'bg-ink' : 'bg-white'
      } ${className}`}
    >
      <div className={`mx-auto mb-3 h-1.5 w-1/3 rounded-full ${dark ? 'bg-neutral-600' : 'bg-neutral-200'}`} />
      <div className="space-y-2 px-1">
        <Bar w="50%" tone={dark ? 'bg-neutral-500' : 'bg-neutral-400'} h="h-1.5" />
        <span
          className={`block font-display text-[clamp(1rem,2.2vw,1.9rem)] leading-none ${dark ? 'text-white' : 'text-ink'}`}
        >
          {dark ? '12.4 KM' : 'PULSE.'}
        </span>
        <div className="flex h-16 items-end gap-1 pt-2">
          {[40, 70, 55, 90, 65, 80, 50].map((h, i) => (
            <span
              key={i}
              className={`flex-1 rounded-sm ${dark ? 'bg-neutral-500' : 'bg-neutral-300'} ${i === 3 ? (dark ? '!bg-white' : '!bg-ink') : ''}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <Bar w="90%" tone={dark ? 'bg-neutral-600' : 'bg-neutral-200'} />
        <Bar w="70%" tone={dark ? 'bg-neutral-600' : 'bg-neutral-200'} />
      </div>
    </div>
  )
  return (
    <>
      <Phone className="left-[22%] top-[16%] -rotate-6" />
      <Phone className="left-[52%] top-[24%] rotate-6" dark />
    </>
  )
}

/** Interface d'analyse : barres + courbe. */
function DashboardVisual() {
  return (
    <div className="absolute inset-x-[8%] top-[14%] bottom-0 flex rounded-t-2xl border-2 border-b-0 border-ink bg-white shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
      <div className="w-[22%] space-y-3 border-r border-neutral-200 p-4">
        <span className="block h-5 w-5 rounded-md bg-ink" />
        {[70, 55, 80, 45].map((w, i) => (
          <Bar key={i} w={`${w}%`} tone={i === 1 ? 'bg-neutral-500' : 'bg-neutral-200'} />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-[4%]">
        <div className="grid grid-cols-3 gap-3">
          {['2.4K', '87%', '+12'].map((v) => (
            <div key={v} className="rounded-lg border border-neutral-200 p-2">
              <Bar w="50%" h="h-1.5" />
              <span className="mt-1 block font-display text-[clamp(0.9rem,1.8vw,1.6rem)] leading-none text-ink">
                {v}
              </span>
            </div>
          ))}
        </div>
        <div className="relative flex flex-1 items-end gap-[3%] rounded-lg bg-neutral-50 p-3">
          {[35, 55, 40, 70, 50, 85, 60, 75].map((h, i) => (
            <span
              key={i}
              className={`flex-1 rounded-t ${i === 5 ? 'bg-ink' : 'bg-neutral-300'}`}
              style={{ height: `${h}%` }}
            />
          ))}
          <svg className="absolute inset-3" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <polyline
              points="0,32 14,24 28,28 42,14 57,20 71,8 85,15 100,6"
              fill="none"
              stroke="#2b2b2b"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

/** Identité visuelle : grande typo + formes. */
function BrandVisual() {
  return (
    <>
      <span className="absolute left-[12%] top-1/2 aspect-square w-[38%] -translate-y-1/2 rounded-full border-2 border-ink" />
      <span className="absolute right-[14%] top-[18%] aspect-square w-[22%] rounded-full bg-ink" />
      <span className="absolute bottom-[14%] right-[30%] aspect-square w-[14%] rounded-full bg-neutral-400" />
      <span className="absolute inset-0 grid place-items-center font-display text-[clamp(4rem,12vw,9rem)] leading-none text-ink">
        M.
      </span>
    </>
  )
}

const visuals = {
  web: WebVisual,
  mobile: MobileVisual,
  dashboard: DashboardVisual,
  brand: BrandVisual,
}

/** Illustration d'un projet (ou sa vraie capture si `image` est renseigné). */
export default function ProjectVisual({ project }: { project: Project }) {
  if (project.image) {
    return (
      <img
        src={project.image}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover grayscale"
      />
    )
  }
  const Visual = visuals[project.visual]
  return <Visual />
}
