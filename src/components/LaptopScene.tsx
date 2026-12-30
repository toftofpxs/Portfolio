import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { LaptopFallback } from './LaptopFallback'

const MODEL_URL = '/models/laptop.glb'
const DRACO_URL = '/draco/'

/* ---------- Réglages ---------- */

/** Rotation de la charnière (nœud "screenflip") : +90° = fermé, -20° = ouvert à ~110°. */
const LID_CLOSED = Math.PI / 2
const LID_OPEN = -0.35

/**
 * Pose finale : vu de trois quarts par le dessus (clavier et écran visibles), en diagonale,
 * la base débordant du cadre à gauche et l'écran en haut à droite.
 * Valeurs ajustées numériquement sur la composition de la maquette.
 */
const POSE = {
  scale: 0.363,
  position: [-0.201, -0.469, 0] as [number, number, number],
  rotZ: 0.249,
  rotX: 0.388,
  rotY: -0.834,
  /** recentre le modèle (dont l'origine est sur la charnière) autour de son centre visuel */
  offset: [0, -1.4, -2.4] as [number, number, number],
}

/** Timeline (secondes) */
const DELAY = 0.6 // après le début de l'anim du texte
const TRAVEL = 1.1 // glissement + rotation
const LID_START = 0.85 // ouverture du couvercle (relative à la fin du délai)

/** Ressort du couvercle : ζ ≈ 0.6 → un léger rebond */
const SPRING_K = 110
const SPRING_C = 13

const PARALLAX_MAX = THREE.MathUtils.degToRad(8)

/* ---------- Helpers ---------- */

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1)
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const lerp = THREE.MathUtils.lerp

/** Matériaux en niveaux de gris pour rester dans la charte. */
function applyGrayscaleMaterials(materials: Record<string, THREE.Material>) {
  const set = (name: string, props: Partial<THREE.MeshStandardMaterial>) => {
    const m = materials[name] as THREE.MeshStandardMaterial | undefined
    if (m) Object.assign(m, props)
  }
  set('aluminium', { color: new THREE.Color('#b3b5b8'), metalness: 0.5, roughness: 0.4 })
  set('matte.001', { color: new THREE.Color('#0c0c0c'), metalness: 0, roughness: 0.6 })
  set('screen.001', { color: new THREE.Color('#050505'), metalness: 0.3, roughness: 0.06 })
  set('keys', { color: new THREE.Color('#1b1b1b'), metalness: 0.1, roughness: 0.55 })
  set('trackpad', { color: new THREE.Color('#a7aaae'), metalness: 0.6, roughness: 0.35 })
  set('touchbar', { color: new THREE.Color('#101010'), metalness: 0.2, roughness: 0.2 })
}

/* ---------- Détails ajoutés au modèle ---------- */

/** Contenu de l'écran : un éditeur de code en niveaux de gris, dessiné dans un canvas. */
function createScreenTexture() {
  const W = 1600
  const H = 1034
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  const box = (x: number, y: number, w: number, h: number, color: string, r = 0) => {
    g.fillStyle = color
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    g.fill()
  }

  // fond d'écran + barre de menu
  const bg = g.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#3a3a3c')
  bg.addColorStop(1, '#161617')
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  box(0, 0, W, 34, 'rgba(255,255,255,0.12)')

  // fenêtre de l'éditeur
  const wx = 110
  const wy = 90
  const ww = W - 220
  const wh = H - 190
  box(wx, wy, ww, wh, '#1e1e1f', 18)
  box(wx, wy, ww, 54, '#2a2a2c', 18)
  box(wx, wy + 36, ww, 18, '#2a2a2c')
  ;['#8a8a8a', '#6a6a6a', '#4a4a4a'].forEach((col, i) => {
    g.fillStyle = col
    g.beginPath()
    g.arc(wx + 34 + i * 30, wy + 27, 9, 0, Math.PI * 2)
    g.fill()
  })

  // barre latérale (arborescence de fichiers)
  box(wx, wy + 54, 260, wh - 54, '#242426')
  for (let i = 0; i < 14; i++) {
    const indent = i % 4 === 0 ? 0 : 24
    box(wx + 30 + indent, wy + 90 + i * 44, 120 + ((i * 37) % 80) - indent, 14, i === 3 ? '#d0d0d0' : '#5c5c5e', 7)
  }

  // lignes de code
  const shades = ['#e6e6e6', '#a8a8aa', '#7c7c7e', '#cfcfcf', '#5a5a5c']
  for (let i = 0; i < 17; i++) {
    const y = wy + 96 + i * 42
    box(wx + 300, y, 28, 12, '#3c3c3e', 6) // numéro de ligne
    let x = wx + 360 + ((i * 7) % 4) * 36
    const words = 2 + ((i * 5) % 4)
    for (let w = 0; w < words; w++) {
      const len = 50 + ((i * 31 + w * 53) % 150)
      if (x + len > wx + ww - 40) break
      box(x, y, len, 14, shades[(i + w) % shades.length], 7)
      x += len + 18
    }
  }

  // curseur
  box(wx + 520, wy + 96 + 8 * 42 - 6, 4, 26, '#ffffff')

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

/** Plan de l'écran, dans le repère du couvercle (nœud screenflip). */
function createScreen() {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8.2, 5.3),
    new THREE.MeshBasicMaterial({ map: createScreenTexture(), toneMapped: false }),
  )
  mesh.name = 'screen-content'
  mesh.position.set(0, 3.05, 0.035)
  return mesh
}

/** Grilles de haut-parleurs de chaque côté du clavier. */
function createSpeakerGrilles() {
  const cols = 5
  const rows = 24
  const geo = new THREE.CircleGeometry(0.022, 10)
  geo.rotateX(-Math.PI / 2)
  const mat = new THREE.MeshStandardMaterial({ color: '#2a2a2b', roughness: 0.8 })
  const mesh = new THREE.InstancedMesh(geo, mat, cols * rows * 2)
  mesh.name = 'speaker-grilles'
  const m = new THREE.Matrix4()
  let i = 0
  for (const side of [-1, 1]) {
    for (let cx = 0; cx < cols; cx++) {
      for (let r = 0; r < rows; r++) {
        m.makeTranslation(side * (3.7 + cx * 0.1), 0.034, 1.45 + r * 0.095)
        mesh.setMatrixAt(i++, m)
      }
    }
  }
  return mesh
}

/** Patins en caoutchouc sous la base. */
function createFeet() {
  const group = new THREE.Group()
  group.name = 'feet'
  const geo = new THREE.CylinderGeometry(0.32, 0.36, 0.06, 24)
  const mat = new THREE.MeshStandardMaterial({ color: '#2b2b2b', roughness: 0.9 })
  for (const [x, z] of [[-3.7, 0.9], [3.7, 0.9], [-3.7, 5.9], [3.7, 5.9]]) {
    const foot = new THREE.Mesh(geo, mat)
    foot.position.set(x, -0.23, z)
    group.add(foot)
  }
  return group
}

/** Ajoute les détails une seule fois (le modèle est mis en cache par useGLTF). */
function addDetails(scene: THREE.Object3D, lid: THREE.Object3D | null) {
  if (scene.getObjectByName('speaker-grilles')) return
  scene.add(createSpeakerGrilles(), createFeet())
  lid?.add(createScreen())
}

/* ---------- Modèle ---------- */

type LaptopProps = {
  reducedMotion: boolean
  /** performance.now() du lancement de l'animation d'entrée de la page */
  startAt: number
  onReady: () => void
}

function Laptop({ reducedMotion, startAt, onReady }: LaptopProps) {
  const { scene, materials } = useGLTF(MODEL_URL, DRACO_URL)

  const lid = useMemo(() => scene.getObjectByName('screenflip') ?? null, [scene])

  useMemo(() => {
    applyGrayscaleMaterials(materials)
    addDetails(scene, lid)
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
  }, [scene, materials, lid])

  const parallax = useRef<THREE.Group>(null)
  const entry = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const lidState = useRef({ angle: LID_CLOSED, velocity: 0 })
  // Si le modèle arrive en retard, l'animation démarre à son arrivée plutôt que d'être sautée.
  const t0 = useRef(0)

  useEffect(() => {
    t0.current = Math.max(startAt + DELAY * 1000, performance.now())
    onReady()
  }, [startAt, onReady])

  // Le Canvas ne capte pas la souris (pointer-events: none) : on écoute la fenêtre.
  useEffect(() => {
    if (reducedMotion) return
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reducedMotion])

  useFrame((_, delta) => {
    const g = entry.current
    const p = parallax.current
    if (!g || !p) return

    // Pas d'animation : tout est directement à sa place.
    if (reducedMotion) {
      g.visible = true
      g.position.set(0, 0, 0)
      g.scale.setScalar(1)
      g.rotation.set(0, 0, 0)
      p.rotation.set(0, 0, 0)
      if (lid) lid.rotation.x = LID_OPEN
      return
    }

    const dt = Math.min(delta, 1 / 30)
    const t = (performance.now() - t0.current) / 1000

    // 1. Glissement + rotation jusqu'à la pose finale, PC fermé et petit au départ.
    g.visible = t >= 0
    const k = easeOutCubic(clamp01(t / TRAVEL))
    g.position.set(lerp(2.4, 0, k), lerp(-1.8, 0, k), lerp(-1, 0, k))
    g.scale.setScalar(lerp(0.6, 1, k))
    g.rotation.y = lerp(-1.6, 0, k)

    // 2. Ouverture du couvercle, ressort amorti (léger rebond).
    const s = lidState.current
    if (t < LID_START) {
      s.angle = LID_CLOSED
      s.velocity = 0
    } else {
      // sous-pas pour une intégration stable
      const steps = 4
      const h = dt / steps
      for (let i = 0; i < steps; i++) {
        const acc = -SPRING_K * (s.angle - LID_OPEN) - SPRING_C * s.velocity
        s.velocity += acc * h
        s.angle += s.velocity * h
      }
    }
    if (lid) lid.rotation.x = s.angle

    // 3. Parallaxe douce qui suit la souris (±8°).
    const introDone = clamp01((t - TRAVEL) / 0.6)
    const targetY = pointer.current.x * PARALLAX_MAX * introDone
    const targetX = pointer.current.y * PARALLAX_MAX * introDone
    p.rotation.y = THREE.MathUtils.damp(p.rotation.y, targetY, 4, dt)
    p.rotation.x = THREE.MathUtils.damp(p.rotation.x, targetX, 4, dt)
  })

  return (
    <Float
      enabled={!reducedMotion}
      speed={1.2}
      rotationIntensity={0.15}
      floatIntensity={0.35}
      floatingRange={[-0.06, 0.06]}
    >
      <group ref={parallax}>
        <group ref={entry} visible={reducedMotion}>
          <group position={POSE.position} rotation-z={POSE.rotZ}>
            <group rotation={[POSE.rotX, POSE.rotY, 0]} scale={POSE.scale}>
              <group position={POSE.offset}>
                <primitive object={scene} />
              </group>
            </group>
          </group>
        </group>
      </group>
    </Float>
  )
}

useGLTF.preload(MODEL_URL, DRACO_URL)

/* ---------- Scène ---------- */

type SceneProps = { startAt: number }

export default function LaptopScene({ startAt }: SceneProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [ready, setReady] = useState(false)
  const handleReady = useMemo(() => () => setReady(true), [])

  return (
    <div className="relative h-full w-full">
      <Canvas
        className="pointer-events-none"
        dpr={[1, 2]}
        shadows
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0, 0, 12], fov: 30 }}
        aria-hidden="true"
      >
        <ambientLight intensity={0.45} />
        {/* lumière d'appoint côté caméra */}
        <directionalLight position={[-4, 2, 10]} intensity={0.8} />
        <directionalLight
          position={[4, 6, 8]}
          intensity={1.6}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0005}
        />
        <Suspense fallback={null}>
          <Environment preset="city" environmentIntensity={0.8} />
          <Laptop reducedMotion={reducedMotion} startAt={startAt} onReady={handleReady} />
        </Suspense>
      </Canvas>

      {!ready && <LaptopFallback />}
    </div>
  )
}
