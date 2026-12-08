import { useEffect, useRef, useState } from 'react'
import analyzeSilhouette from './assets/web-silhouette-analyze.json'
import evolveSilhouette from './assets/web-silhouette-evolve.json'

const phases = ['Analyze', 'Strategize', 'Optimize', 'Evolve'] as const
const phaseDuration = 2000
const pointCount = 2680
const palettes = [
  ['#1b649b', '#268adb', '#38affe', '#51dfff', '#a4f9ff'],
  ['#137d73', '#1fa981', '#23d8bf', '#64f7da', '#c1fff2'],
  ['#18864b', '#27bd61', '#42ed69', '#76ff80', '#c6ffc1'],
]
const spriteSize = 8
const phaseShape = [0, 1, 2, 3]
const particlePositions = [
  [9, 31], [86, 38], [19, 64], [76, 24], [83, 61], [16, 39], [71, 76], [12, 79],
  [32, 14], [79, 48], [21, 24], [89, 54], [61, 18], [21, 83], [43, 8], [87, 76],
]

type Point = { x: number; y: number; z: number }

function makePointSprites() {
  const sprites = document.createElement('canvas')
  const palette = palettes.flat()
  sprites.width = spriteSize * palette.length
  sprites.height = spriteSize
  const painter = sprites.getContext('2d')
  if (!painter) return sprites

  palette.forEach((color, index) => {
    const x = index * spriteSize + spriteSize / 2
    const y = spriteSize / 2
    const gradient = painter.createRadialGradient(x, y, 0, x, y, spriteSize / 2)
    gradient.addColorStop(0, color)
    gradient.addColorStop(.4, color)
    gradient.addColorStop(1, `${color}00`)
    painter.fillStyle = gradient
    painter.fillRect(index * spriteSize, 0, spriteSize, spriteSize)
  })
  return sprites
}

function makeShapes(canvas: HTMLCanvasElement) {
  const unit = Math.min(canvas.width, canvas.height) / 2
  // The exported points already have negative y at the head and positive y at the feet.
  const fromWeb = (points: number[][]) => points.map(([x, y, z]) => ({
    x: x * unit,
    y: y * unit,
    z: z * unit,
  }))

  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  const sphere = Array.from({ length: pointCount }, (_, index): Point => {
    const latitude = 1 - 2 * (index + .5) / pointCount
    const ring = Math.sqrt(1 - latitude * latitude)
    const angle = index * goldenAngle
    return { x: 130 * ring * Math.cos(angle), y: 130 * latitude, z: 130 * ring * Math.sin(angle) }
  })

  const torus = Array.from({ length: pointCount }, (_, index): Point => {
    const around = index * goldenAngle
    const tube = index * Math.PI * (Math.sqrt(2) - 1)
    const radius = 103 + 34 * Math.cos(tube)
    const y = radius * Math.sin(around)
    const z = 34 * Math.sin(tube)
    return { x: radius * Math.cos(around), y: .87 * y - .5 * z, z: .5 * y + .87 * z }
  })

  // Match nearby height bands first so particles travel in coherent streams.
  const spatialOrder = (a: Point, b: Point) => Math.floor(a.y / 12) - Math.floor(b.y / 12) || a.x - b.x
  return [fromWeb(analyzeSilhouette), sphere, torus, fromWeb(evolveSilhouette)].map(shape => {
    const sorted = shape.sort(spatialOrder)
    const weights = new Uint8Array(pointCount)
    const positions = Array.from({ length: pointCount }, (_, slot) => sorted[Math.floor(slot * sorted.length / pointCount)])
    const slotFor = (index: number) => Math.ceil(index * pointCount / sorted.length)
    sorted.forEach((_, index) => { weights[slotFor(index)] = 1 })
    const links = makeLinks(sorted).map(([a, b]): [number, number] => [slotFor(a), slotFor(b)])
    return { positions, weights, links }
  })
}

function makeLinks(shape: Point[]) {
  const cellSize = 16
  const cell = (x: number, y: number, z: number) => `${x},${y},${z}`
  const bins = new Map<string, number[]>()
  shape.forEach(({ x, y, z }, index) => {
    const key = cell(Math.floor(x / cellSize), Math.floor(y / cellSize), Math.floor(z / cellSize))
    const bucket = bins.get(key)
    if (bucket) bucket.push(index)
    else bins.set(key, [index])
  })
  const links: [number, number][] = []
  for (let i = 0; i < shape.length; i += 5) {
    const { x, y, z } = shape[i]
    const cx = Math.floor(x / cellSize)
    const cy = Math.floor(y / cellSize)
    const cz = Math.floor(z / cellSize)
    let closest = -1
    let distance = cellSize * cellSize
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      const bucket = bins.get(cell(cx + dx, cy + dy, cz + dz))
      if (!bucket) continue
      for (const index of bucket) {
        const target = shape[index]
        const squared = (target.x - x) ** 2 + (target.y - y) ** 2 + (target.z - z) ** 2
        if (squared > 24 && squared < distance) {
          closest = index
          distance = squared
        }
      }
    }
    if (closest !== -1) links.push([i, closest])
  }
  return links
}

function strokeLinks(context: CanvasRenderingContext2D, links: [number, number][], screen: Float32Array, alpha: number) {
  if (alpha < .025) return
  context.beginPath()
  for (const [a, b] of links) {
    const x = screen[a * 2]
    const y = screen[a * 2 + 1]
    const endX = screen[b * 2]
    const endY = screen[b * 2 + 1]
    if ((x - endX) ** 2 + (y - endY) ** 2 > 420) continue
    context.moveTo(x, y)
    context.lineTo(endX, endY)
  }
  context.lineWidth = .7
  context.strokeStyle = `rgba(87, 209, 255, ${alpha})`
  context.stroke()
}

function renderCloud(
  context: CanvasRenderingContext2D,
  shapes: ReturnType<typeof makeShapes>,
  sprites: HTMLCanvasElement,
  screen: Float32Array,
  phase: number,
  mix: number,
  seconds: number,
) {
  const fromShape = phaseShape[(phase + phases.length - 1) % phases.length]
  const toShape = phaseShape[phase]
  const from = shapes[fromShape]
  const to = shapes[toShape]
  const yaw = Math.sin(seconds * 1.08) * .28
  const cosine = Math.cos(yaw)
  const sine = Math.sin(yaw)
  const sway = Math.sin(seconds * 1.65) * 3.5

  context.clearRect(0, 0, context.canvas.width, context.canvas.height)
  for (let i = 0; i < pointCount; i++) {
    const a = from.positions[i]
    const b = to.positions[i]
    const x = a.x + (b.x - a.x) * mix
    const y = a.y + (b.y - a.y) * mix
    const z = a.z + (b.z - a.z) * mix
    const depth = z * cosine - x * sine
    const scale = 1 + depth * .00105
    screen[i * 2] = 200 + (x * cosine + z * sine) * scale
    screen[i * 2 + 1] = 220 + y * scale + sway
    screen[pointCount * 2 + i] = depth
  }
  if (fromShape === toShape) {
    strokeLinks(context, to.links, screen, .27)
  } else {
    strokeLinks(context, from.links, screen, .27 * (1 - mix))
    strokeLinks(context, to.links, screen, .27 * mix)
  }
  for (let i = 0; i < pointCount; i++) {
    // Extra slots fade in for the geometric shapes, while a settled human draws only its 1,800 points.
    const opacity = from.weights[i] * (1 - mix) + to.weights[i] * mix
    if (opacity === 0) continue
    context.globalAlpha = opacity
    const depth = screen[pointCount * 2 + i]
    const intensity = depth * .016 + (i % 13) / 14 + 2.1
    const tone = Math.max(0, Math.min(4, Math.round(intensity)))
    const family = (Math.imul(i, 1664525) >>> 9) % palettes.length
    const color = family * palettes[family].length + tone
    const size = (1.7 + (i % 7) * .18 + Math.max(0, depth) * .004) * (1 + depth * .00105)
    context.drawImage(sprites, color * spriteSize, 0, spriteSize, spriteSize, screen[i * 2], screen[i * 2 + 1], size, size)
  }
  context.globalAlpha = 1
}

export default function CoverHologram() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState(0)
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const renderer = canvas.current?.getContext('2d')
    if (!renderer) return
    const context = renderer
    const shapes = makeShapes(context.canvas)
    const sprites = makePointSprites()
    const screen = new Float32Array(pointCount * 3)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0

    function sync() {
      cancelAnimationFrame(frame)
      setAnimated(!motion.matches)
      if (motion.matches) {
        renderCloud(context, shapes, sprites, screen, 0, 1, 0)
        return
      }

      let start: number | undefined
      let lastPhase = -1
      function animate(now: number) {
        start ??= now
        const elapsed = now - start
        const nextPhase = Math.floor(elapsed / phaseDuration) % phases.length
        if (nextPhase !== lastPhase) {
          setPhase(nextPhase)
          lastPhase = nextPhase
        }
        const progress = Math.min((elapsed % phaseDuration) / 1190, 1)
        const mix = progress ** 3 * (progress * (6 * progress - 15) + 10)
        renderCloud(context, shapes, sprites, screen, nextPhase, mix, elapsed / 1000)
        frame = requestAnimationFrame(animate)
      }
      frame = requestAnimationFrame(animate)
    }

    sync()
    motion.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', sync)
    }
  }, [])

  const label = phases[animated ? phase : 0]

  return <figure className="coverVisual" aria-label="Holograma que se transforma en figura humana, esfera y anillo">
    <div className={`hologramScene ${animated ? 'is-animated' : ''}`} data-phase={label.toLowerCase()}>
      <div className="hologramFloor" aria-hidden="true" />
      <div className="hologramParticles" aria-hidden="true">{particlePositions.map(([x, y], i) =>
        <i key={`${x}-${y}`} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * .39}s` }} />)}</div>
      <canvas ref={canvas} className="hologramAthlete" width="400" height="440" aria-hidden="true" />
      {animated && phase === 0 && <div className="hologramScan" aria-hidden="true" />}
    </div>
    <figcaption className="hologramPhase" aria-label={label}>
      <span className="hologramPhaseNames" aria-hidden="true">{phases.map(name =>
        <span key={name} className={name === label ? 'active' : undefined}>{name}</span>)}</span>
      {animated && <span className="hologramSteps" aria-hidden="true">{phases.map((name, i) =>
      <i key={name} className={i === phase ? 'active' : undefined} />)}</span>}</figcaption>
  </figure>
}
