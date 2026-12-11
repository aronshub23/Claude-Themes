// The Tidal Fracture backdrop, built once as an SVG string.
//
// A fast vortex on black. Seven liquid streams wind out of a dark eye in the
// middle, breaking into shards with a wall toward the eye, so they read as a
// tunnel. Light runs out along them, and loose threads of light flow the
// other way. Round the edges, clouds of glowing dots drift loose and gather
// into shapes (a block piece, a star, a coil, a cube) and scatter again, each
// on its own clock. Falling-block pieces, single cubes and glossy droplets fly
// out of the eye, growing as they come nearer. Pools of liquid purple, jade and
// aqua swirl in the corners. The middle and the foot stay dark for the words.

export const TIDE = {
  purple: '#b26bff',
  violet: '#8a4dff',
  orchid: '#d58cff',
  indigo: '#5b2bd9',
  green: '#4dff88',
  jade: '#14a88c',
  aqua: '#3ee8e0',
} as const

type Hue = keyof typeof TIDE
const HUES = Object.keys(TIDE) as Hue[]

// Shades for each hue: a lit face, a side and a shadow side, and an edge line.
const SHADES: Record<Hue, { top: string; left: string; right: string; edge: string }> = {
  purple: { top: '#c995ff', left: '#8f4ae6', right: '#5a2399', edge: '#ecd9ff' },
  violet: { top: '#a57aff', left: '#6b34e0', right: '#3f1a91', edge: '#d9c9ff' },
  orchid: { top: '#e7b5ff', left: '#b866e6', right: '#7a3399', edge: '#f8e6ff' },
  indigo: { top: '#8a63f0', left: '#4f24bf', right: '#2c1173', edge: '#c3b0ff' },
  green: { top: '#8dffb4', left: '#2fd96b', right: '#138a3f', edge: '#e0ffe9' },
  jade: { top: '#3fd1b2', left: '#0f8f76', right: '#075446', edge: '#b9fff0' },
  aqua: { top: '#8ff5f0', left: '#22c4bd', right: '#0d7a76', edge: '#dcfffd' },
}

// A small seeded generator, so the scene is the same at every load.
function rng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const r0 = (n: number) => Math.round(n)
const r1 = (n: number) => Math.round(n * 10) / 10
const r2 = (n: number) => Math.round(n * 100) / 100
const RAD = Math.PI / 180

type Pt = readonly [number, number]

// The spiral every part follows: the angle, in degrees, at a distance from
// the eye. It turns fast near the eye and slower outward, like a whirlpool.
const R_IN = 30
const R_OUT = 1050
const SWEEP = 170
const spiral = (r: number) => (SWEEP * Math.log(r / R_IN)) / Math.log(R_OUT / R_IN)

// ---------------------------------------------------------------- ribbons

type Arm = { hue: Hue; at: number; width: number; phase: number; pulse: number }

// Seven streams, four of them purple; the purples are the widest.
const ARMS: Arm[] = [
  { hue: 'purple', at: 0, width: 0.13, phase: 0.3, pulse: 6 },
  { hue: 'jade', at: 51, width: 0.1, phase: 2.1, pulse: 7 },
  { hue: 'violet', at: 103, width: 0.12, phase: 4.0, pulse: 6.5 },
  { hue: 'aqua', at: 154, width: 0.08, phase: 1.2, pulse: 7.5 },
  { hue: 'orchid', at: 206, width: 0.12, phase: 5.1, pulse: 5.5 },
  { hue: 'green', at: 257, width: 0.08, phase: 3.3, pulse: 8 },
  { hue: 'indigo', at: 309, width: 0.11, phase: 0.9, pulse: 6.5 },
]

// The streams wander off the spiral and back, so they flow free.
function armPoint(arm: Arm, r: number): Pt {
  const a = (spiral(r) + arm.at + 16 * Math.sin(r * 0.0065 + arm.phase)) * RAD
  return [r * Math.cos(a), r * Math.sin(a)]
}

// Half the stream's width at a distance: it widens outward and swells and
// narrows like a current.
const halfWidth = (arm: Arm, r: number) => 0.5 * (arm.width * r + 3) * (1 + 0.55 * Math.sin(r * 0.012 + arm.phase))

// A point beside the centre line: `side` of the half-width across it.
function armEdge(arm: Arm, r: number, side: number): Pt {
  const p = armPoint(arm, r)
  const q = armPoint(arm, r * 1.01)
  const dx = q[0] - p[0]
  const dy = q[1] - p[1]
  const l = Math.hypot(dx, dy)
  const w = halfWidth(arm, r) * side
  return [p[0] - (dy / l) * w, p[1] + (dx / l) * w]
}

const ptsD = (pts: readonly Pt[]) => 'M' + pts.map(([x, y]) => `${r0(x)} ${r0(y)}`).join('L') + 'Z'

function ribbons(rand: () => number) {
  const streams: string[] = []
  const faces: string[] = []
  const lines: string[] = []
  const glows: string[] = []
  const grads: string[] = []

  for (const [i, arm] of ARMS.entries()) {
    const s = SHADES[arm.hue]
    const hue = TIDE[arm.hue]

    // The stream itself: one smooth, see-through band from the eye outward.
    const near: Pt[] = []
    const far: Pt[] = []
    for (let r = 40; r <= R_OUT * 1.02; r *= 1.1) {
      near.push(armEdge(arm, r, 1))
      far.push(armEdge(arm, r, -1))
    }
    streams.push(`<path class="st" fill="url(#a${i})" stroke="${hue}" d="${ptsD([...near, ...far.reverse()])}"/>`)

    // Shards breaking off it: each a little longer than the last, knocked
    // off the line and tilted.
    const shards: string[] = []
    let r = 60 + rand() * 30
    while (r < R_OUT) {
      const len = r * (0.09 + rand() * 0.08)
      const off = (rand() - 0.5) * 1.6
      const w = 0.45 + rand() * 0.35
      const tilt = (rand() - 0.5) * 0.5
      shards.push(
        ptsD([
          armEdge(arm, r, off + w + tilt),
          armEdge(arm, r + len, off + w - tilt),
          armEdge(arm, r + len, off - w - tilt),
          armEdge(arm, r, off - w + tilt),
        ]),
      )
      r += len * (2.1 + rand() * 1.5)
    }
    const d = shards.join('')
    faces.push(`<path fill="url(#a${i})" stroke="${s.edge}" d="${d}"/>`)
    grads.push(
      `<radialGradient id="a${i}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1050">` +
        `<stop offset="0" stop-color="${s.left}" stop-opacity="0"/>` +
        `<stop offset=".15" stop-color="${s.left}" stop-opacity=".6"/>` +
        `<stop offset=".5" stop-color="${hue}"/>` +
        `<stop offset=".85" stop-color="${s.top}"/>` +
        `<stop offset="1" stop-color="${hue}" stop-opacity=".85"/></radialGradient>`,
    )

    // The centre line, for light to run along.
    const centre: Pt[] = []
    for (let rr = 40; rr <= R_OUT; rr *= 1.13) {
      centre.push(armPoint(arm, rr))
    }
    const cd = 'M' + centre.map(([x, y]) => `${r0(x)} ${r0(y)}`).join('L')
    const style = `animation-duration:${arm.pulse}s;animation-delay:${r1(-rand() * arm.pulse)}s`
    const rest = r0(rand() * 1000)
    glows.push(`<path class="pg" stroke="${hue}" pathLength="1000" stroke-dashoffset="${rest}" style="${style}" d="${cd}"/>`)
    lines.push(`<path class="pc" stroke="${s.edge}" pathLength="1000" stroke-dashoffset="${rest}" style="${style}" d="${cd}"/>`)
  }
  return { streams, faces, lines, glows, grads }
}

// ---------------------------------------------------------------- fragments

// Isometric projection of a cube corner, one unit to `u` points.
const C30 = Math.cos(30 * RAD)
const iso = (x: number, y: number, z: number, u: number): Pt => [(x - y) * C30 * u, ((x + y) * 0.5 - z) * u]

type Cell = readonly [number, number, number]

// Falling-block pieces, some lying flat, some standing.
const PIECES: Cell[][] = [
  [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0]], // T
  [[0, 0, 0], [0, 0, 1], [0, 0, 2], [1, 0, 0]], // L, standing
  [[0, 0, 0], [1, 0, 0], [1, 1, 0], [2, 1, 0]], // S
  [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]], // O
  [[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0]], // I
  [[0, 0, 0], [1, 0, 0], [1, 0, 1], [2, 0, 1]], // Z, standing
  [[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 2, 0]], // J
  [[0, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]], // a corner
]

// A piece as SVG around its own centre, its cubes pulled a little apart so it
// looks fractured, one of them sometimes drifting off.
function piece(cells: readonly Cell[], hue: Hue, u: number, rand: () => number): string {
  const s = SHADES[hue]
  const spread = 1.14
  const loose = rand() < 0.5 ? Math.floor(rand() * cells.length) : -1
  const placed = cells.map(([x, y, z], i) => {
    const k = i === loose ? 0.45 : 0
    return [x * spread + k, y * spread - k * 0.4, z * spread + k] as const
  })
  // Far cubes first.
  placed.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]))

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const [x, y, z] of placed) {
    for (const p of [iso(x, y, z + 1, u), iso(x + 1, y + 1, z, u), iso(x + 1, y, z, u), iso(x, y + 1, z, u)]) {
      minX = Math.min(minX, p[0])
      maxX = Math.max(maxX, p[0])
      minY = Math.min(minY, p[1])
      maxY = Math.max(maxY, p[1])
    }
  }
  const ox = (minX + maxX) / 2
  const oy = (minY + maxY) / 2
  // A face as a start point and three relative steps, in whole points.
  const face = (pts: readonly Pt[]) => {
    const q = pts.map(([px, py]) => [r0(px - ox), r0(py - oy)] as const)
    let d = `M${q[0]![0]} ${q[0]![1]}`
    for (let k = 1; k < q.length; k++) {
      d += `l${q[k]![0] - q[k - 1]![0]} ${q[k]![1] - q[k - 1]![1]}`
    }
    return d + 'z'
  }

  const out: string[] = []
  for (const [x, y, z] of placed) {
    const t = face([iso(x, y, z + 1, u), iso(x + 1, y, z + 1, u), iso(x + 1, y + 1, z + 1, u), iso(x, y + 1, z + 1, u)])
    const l = face([iso(x, y + 1, z, u), iso(x + 1, y + 1, z, u), iso(x + 1, y + 1, z + 1, u), iso(x, y + 1, z + 1, u)])
    const r = face([iso(x + 1, y, z, u), iso(x + 1, y + 1, z, u), iso(x + 1, y + 1, z + 1, u), iso(x + 1, y, z + 1, u)])
    // Each cube drawn whole in turn, so near ones cover far ones; the
    // piece's group gives the faces their shades and edge line.
    out.push(`<path class="t" d="${t}"/><path class="l" d="${l}"/><path class="r" d="${r}"/>`)
  }
  return `<g class="k ${hue}">${out.join('')}</g>`
}

// The shades of a piece's faces and edges, by hue.
const pieceRules = () =>
  (Object.keys(SHADES) as Hue[])
    .map(h => {
      const s = SHADES[h]
      return `.${h} .t{fill:${s.top}}.${h} .l{fill:${s.left}}.${h} .r{fill:${s.right}}.${h}{stroke:${s.edge}}`
    })
    .join('')

// A glossy droplet: a sphere, or a drop with its tail behind it.
function droplet(hue: Hue, size: number, tail: boolean): string {
  const body = `<circle r="${size}" fill="url(#o${HUES.indexOf(hue)})"/>`
  const drop = tail
    ? `<path fill="url(#o${HUES.indexOf(hue)})" d="M${-size} 0C${-size} ${r1(-size * 0.9)} ${r1(-size * 0.5)} ${r1(-size * 1.6)} 0 ${r1(-size * 2.6)}C${r1(size * 0.5)} ${r1(-size * 1.6)} ${size} ${r1(-size * 0.9)} ${size} 0Z"/>`
    : ''
  const shine = `<circle class="gl" cx="${r1(-size * 0.35)}" cy="${r1(-size * 0.4)}" r="${r1(size * 0.26)}"/>`
  return drop + body + shine
}

// The flight out of the eye: where a fragment is, how big and how far round,
// and how bright, at points through its flight. Its radius grows faster as it
// nears, as if it were coming toward you; it fades in at the eye and out at
// the edge.
const fadeAt = (p: number) => (p < 0.14 ? p / 0.14 : p > 0.88 ? (1 - p) / 0.12 : 1) * 0.95

function flightAt(p: number) {
  const r = R_IN * Math.pow(R_OUT / R_IN, Math.pow(p, 0.85))
  return { r, a: spiral(r), s: 0.08 + 2.1 * Math.pow(p, 1.6), o: fadeAt(p) }
}

const flightStyle = (f: ReturnType<typeof flightAt>) =>
  `transform:rotate(${r0(f.a)}deg) translateX(${r0(f.r)}px) scale(${r2(f.s)});opacity:${r1(f.o)}`

// Keyframes close enough together that the straight steps between them
// still read as a curve.
const FLIGHT_STOPS = [0, 0.07, 0.14, 0.25, 0.37, 0.5, 0.62, 0.75, 0.88, 1]

// How long a flight takes, by class: quick, so the vortex churns.
const FLIGHT_SECONDS = [8, 9.5, 11, 12.5, 14, 15.5]

// How long a block rocks one way, and a droplet takes to turn, by class.
const ROCK_SECONDS = [3, 4, 5.5]
const TURN_SECONDS = [6, 9, 13]

function fragments(rand: () => number): string {
  // Purples come most often.
  const hues: Hue[] = ['purple', 'purple', 'violet', 'orchid', 'indigo', 'purple', 'jade', 'aqua', 'green', 'violet', 'jade', 'orchid', 'aqua', 'green']
  const out: string[] = []
  const count = 34
  for (let i = 0; i < count; i++) {
    const hue = hues[Math.floor(rand() * hues.length)]!
    const kind = rand()
    let art: string
    let spin: string
    if (kind < 0.2) {
      art = piece(PIECES[Math.floor(rand() * PIECES.length)]!, hue, 12 + rand() * 6, rand)
      // Blocks rock, so they stay readable as blocks.
      spin = `rk${Math.floor(rand() * ROCK_SECONDS.length)}`
    } else if (kind < 0.6) {
      // A cube or two broken off a piece.
      const cells = PIECES[Math.floor(rand() * PIECES.length)]!
      art = piece(cells.slice(0, 1 + Math.floor(rand() * 2)), hue, 10 + rand() * 8, rand)
      spin = `rk${Math.floor(rand() * ROCK_SECONDS.length)}`
    } else {
      art = droplet(hue, 7 + rand() * 8, rand() < 0.55)
      spin = `tn${Math.floor(rand() * TURN_SECONDS.length)}`
    }

    const c = Math.floor(rand() * FLIGHT_SECONDS.length)
    const p = rand()
    // At rest (reduced motion) each one sits where its flight has got to.
    out.push(
      `<g transform="rotate(${r0(rand() * 360)})">` +
        `<g class="fly f${c}" style="animation-delay:${r1(-p * FLIGHT_SECONDS[c]!)}s;${flightStyle(flightAt(p))}">` +
        `<g class="${spin}">${art}</g></g></g>`,
    )
  }
  return out.join('')
}

const flightRules = () =>
  '@keyframes fly{' +
  FLIGHT_STOPS.map(p => `${r0(p * 100)}%{${flightStyle(flightAt(p))}}`).join('') +
  '}' +
  FLIGHT_SECONDS.map((t, i) => `.f${i}{animation-duration:${t}s}`).join('') +
  ROCK_SECONDS.map((t, i) => `.rk${i}{animation:rock ${t}s ease-in-out infinite alternate;transform-origin:0 0}`).join('') +
  TURN_SECONDS.map((t, i) => `.tn${i}{animation:spin ${t}s linear infinite${i % 2 ? ' reverse' : ''};transform-origin:0 0}`).join('')

// ---------------------------------------------------------------- shapes

// Points evenly spaced along a line through `pts`, closed or not.
function along(pts: readonly Pt[], n: number, closed: boolean): Pt[] {
  const line = closed ? [...pts, pts[0]!] : pts
  const lens: number[] = []
  let total = 0
  for (let i = 1; i < line.length; i++) {
    const l = Math.hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1])
    lens.push(l)
    total += l
  }
  const out: Pt[] = []
  const count = closed ? n : n - 1
  for (let k = 0; k <= count - (closed ? 1 : 0); k++) {
    let at = (k / count) * total
    let i = 0
    while (i < lens.length - 1 && at > lens[i]!) {
      at -= lens[i]!
      i++
    }
    const t = lens[i]! === 0 ? 0 : at / lens[i]!
    const a = line[i]!
    const b = line[i + 1]!
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
  }
  return out
}

// A falling-block piece drawn in dots: a 3 by 3 patch of dots for each cell.
function blockDots(cells: readonly (readonly [number, number])[]): Pt[] {
  const out: Pt[] = []
  for (const [cx, cy] of cells) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        out.push([cx * 40 + i * 12, cy * 40 + j * 12])
      }
    }
  }
  return out
}

// Every shape as points round its own middle, about 200 points across.
function shapes(): Pt[][] {
  const star: Pt[] = []
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    const r = i % 2 ? 42 : 100
    star.push([r * Math.cos(a), r * Math.sin(a)])
  }
  const coil: Pt[] = []
  for (let t = 0.6; t < 4.6 * Math.PI; t += 0.36) {
    coil.push([t * 7 * Math.cos(t), t * 7 * Math.sin(t)])
  }
  const wave: Pt[] = []
  for (let i = 0; i < 38; i++) {
    const x = -120 + i * 6.5
    wave.push([x, 38 * Math.sin(x * 0.045)], [x, 38 * Math.sin(x * 0.045 + 2.4) + 4])
  }
  const diamond: Pt[] = []
  for (let i = -4; i <= 4; i++) {
    for (let j = -4 + Math.abs(i); j <= 4 - Math.abs(i); j++) {
      diamond.push([i * 20, j * 20])
    }
  }
  // A cube seen from above a corner: its outline and the three near edges.
  const c = Math.cos(30 * RAD) * 90
  const cube = [
    ...along([[0, -90], [c, -45], [c, 45], [0, 90], [-c, 45], [-c, -45]], 30, true),
    ...along([[0, 0], [0, 90]], 6, false).slice(1),
    ...along([[0, 0], [c, -45]], 6, false).slice(1),
    ...along([[0, 0], [-c, -45]], 6, false),
  ]
  const tri = along([[0, -100], [95, 70], [-95, 70]], 36, true)
  const drop: Pt[] = []
  for (let t = 0; t < Math.PI * 2; t += Math.PI / 18) {
    // A teardrop, point up.
    drop.push([62 * Math.sin(t) * Math.pow(Math.sin(t / 2), 1.2), -95 * Math.cos(t / 2) + 40])
  }
  const zig = along([[-110, -40], [-55, 40], [0, -40], [55, 40], [110, -40]], 34, false)
  const blocks = [
    blockDots([[0, 0], [1, 0], [2, 0], [1, 1]]),
    blockDots([[0, 0], [0, 1], [0, 2], [1, 2]]),
    blockDots([[0, 0], [1, 0], [1, 1], [2, 1]]),
  ]
  return [blocks[0]!, star, coil, wave, diamond, cube, blocks[1]!, tri, drop, zig, blocks[2]!]
}

// Where each shape forms: round the edges, clear of the middle and the foot;
// and, on a phone, down the narrow strip it shows.
const SPOTS: { x: number; y: number; px: number; py: number; hues: [Hue, Hue] }[] = [
  { x: 250, y: 170, px: 680, py: 110, hues: ['purple', 'aqua'] },
  { x: 600, y: 100, px: 900, py: 210, hues: ['orchid', 'green'] },
  { x: 1050, y: 115, px: 700, py: 300, hues: ['aqua', 'purple'] },
  { x: 1380, y: 220, px: 920, py: 390, hues: ['violet', 'green'] },
  { x: 160, y: 470, px: 660, py: 600, hues: ['green', 'orchid'] },
  { x: 1450, y: 500, px: 930, py: 680, hues: ['purple', 'jade'] },
  { x: 330, y: 750, px: 690, py: 770, hues: ['jade', 'violet'] },
  { x: 1280, y: 760, px: 910, py: 860, hues: ['orchid', 'aqua'] },
  { x: 820, y: 230, px: 800, py: 470, hues: ['violet', 'aqua'] },
]

// How the loose dots fly: one way out, a curve round, and back, in some of
// sixteen directions and two distances. A group of dots, picked from all over
// a shape, flies together, so a shape comes apart into a scatter.
const DIRS = 16
const REACH = [170, 320]

const scatterRules = () => {
  const out: string[] = []
  for (let d = 0; d < DIRS; d++) {
    for (const [k, reach] of REACH.entries()) {
      const a = (d / DIRS) * Math.PI * 2 + k * 0.2
      const ux = Math.cos(a)
      const uy = Math.sin(a)
      const swing = (d % 2 ? 1 : -1) * reach * 0.45
      const t = (x: number, y: number) => `transform:translate(${r0(x)}px,${r0(y)}px)`
      out.push(
        `@keyframes m${d}${k}{0%,8%,92%,100%{transform:translate(0px,0px);opacity:1}` +
          `38%{${t(ux * reach, uy * reach)};opacity:.55}` +
          `66%{${t(ux * reach * 1.1 - uy * swing, uy * reach * 1.1 + ux * swing)};opacity:.6}}` +
          `.m${d}${k}{animation-name:m${d}${k}}`,
      )
    }
  }
  return out.join('')
}

function constellations(rand: () => number): { svg: string; css: string } {
  const all = shapes()
  const out: string[] = []
  const css: string[] = []
  const phone: string[] = []
  for (const [i, spot] of SPOTS.entries()) {
    const pts = all[(i * 4 + Math.floor(rand() * all.length)) % all.length]!
    // Put the points in a shuffled order, then deal them out in groups of three.
    const order = pts.map(p => ({ p, k: rand() })).sort((a, b) => a.k - b.k)
    let cx = 0
    let cy = 0
    for (const { p } of order) {
      cx += p[0] / order.length
      cy += p[1] / order.length
    }
    const groups: string[] = []
    for (let g = 0; g < order.length; g += 3) {
      const d = order
        .slice(g, g + 3)
        .map(({ p }) => `M${r0((p[0] - cx) * 1.3)} ${r0((p[1] - cy) * 1.3)}h0`)
        .join('')
      const hue = spot.hues[rand() < 0.7 ? 0 : 1]
      // Mostly the hue itself, now and then a white-hot speck.
      const color = rand() < 0.8 ? TIDE[hue] : SHADES[hue].edge
      const cls = `m${Math.floor(rand() * DIRS)}${Math.floor(rand() * REACH.length)}`
      groups.push(`<path class="${cls}" stroke="${color}" d="${d}"/>`)
    }
    const seconds = r1(13 + rand() * 9)
    css.push(`.q${i} path{animation-duration:${seconds}s;animation-delay:${r1(-rand() * seconds)}s}`)
    phone.push(`.q${i}{transform:translate(${spot.px}px,${spot.py}px) scale(.62)}`)
    const turn = r0(50 + rand() * 50)
    out.push(
      `<g class="q${i}" transform="translate(${spot.x} ${spot.y})">` +
        `<g class="drift" style="animation-duration:${turn}s${i % 2 ? ';animation-direction:reverse' : ''}">${groups.join('')}</g></g>`,
    )
  }
  return { svg: `<g class="dots">${out.join('')}</g>`, css: css.join('') + `@media (max-aspect-ratio: 1/1){${phone.join('')}}` }
}

// ---------------------------------------------------------------- threads

// Loose threads of light that wander round the eye against the flow, with
// beads of light running out along them.
function threads(rand: () => number): string {
  const tones: Hue[] = ['orchid', 'aqua', 'purple', 'green', 'violet', 'jade']
  return tones
    .map((hue, i) => {
      const at = i * 60 + rand() * 30
      const phase = rand() * 6
      const pts: Pt[] = []
      for (let r = 110; r <= 1150; r *= 1.08) {
        const a = (-spiral(r) * 0.8 + at + 28 * Math.sin(r * 0.009 + phase)) * RAD
        const rr = r * (1 + 0.08 * Math.sin(r * 0.02 + phase))
        pts.push([rr * Math.cos(a), rr * Math.sin(a)])
      }
      const d = 'M' + pts.map(([x, y]) => `${r0(x)} ${r0(y)}`).join('L')
      const t = r1(7 + rand() * 5)
      return `<path class="th" stroke="${SHADES[hue].top}" stroke-width="${r1(1.2 + rand() * 1.6)}" pathLength="1000" stroke-dashoffset="${r0(rand() * 1000)}" style="animation-duration:${t}s" d="${d}"/>`
    })
    .join('')
}

// ---------------------------------------------------------------- pools

// A smooth closed blob through points round a centre (Catmull-Rom to Bezier).
function blob(rand: () => number, size: number, n: number, wobble: number): string {
  const pts: Pt[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const r = size * (1 - wobble + rand() * wobble * 2)
    pts.push([r * Math.cos(a), r * Math.sin(a)])
  }
  let d = `M${r0(pts[0]![0])} ${r0(pts[0]![1])}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]!
    const p1 = pts[i]!
    const p2 = pts[(i + 1) % n]!
    const p3 = pts[(i + 2) % n]!
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${r0(c1[0])} ${r0(c1[1])} ${r0(c2[0])} ${r0(c2[1])} ${r0(p2[0])} ${r0(p2[1])}`
  }
  return d + 'Z'
}

type Pool = {
  x: number
  y: number
  size: number
  // Layers from the back: a hue each, turning one way or the other.
  layers: { hue: Hue; scale: number; dx: number; dy: number; turn: number }[]
  breathe: number
}

const POOLS: Pool[] = [
  {
    x: 110, y: 100, size: 230, breathe: 11,
    layers: [
      { hue: 'indigo', scale: 1, dx: 0, dy: 0, turn: 80 },
      { hue: 'violet', scale: 0.78, dx: 30, dy: 20, turn: -60 },
      { hue: 'purple', scale: 0.55, dx: 60, dy: 50, turn: 45 },
      { hue: 'orchid', scale: 0.3, dx: 90, dy: 80, turn: -38 },
    ],
  },
  {
    x: 1510, y: 930, size: 240, breathe: 13,
    layers: [
      { hue: 'jade', scale: 1, dx: 0, dy: 0, turn: -90 },
      { hue: 'aqua', scale: 0.62, dx: -50, dy: -40, turn: 55 },
      { hue: 'green', scale: 0.32, dx: -90, dy: -80, turn: -40 },
    ],
  },
  {
    x: 1540, y: 60, size: 140, breathe: 9,
    layers: [
      { hue: 'violet', scale: 1, dx: 0, dy: 0, turn: 70 },
      { hue: 'aqua', scale: 0.55, dx: -30, dy: 25, turn: -50 },
    ],
  },
  {
    x: 60, y: 960, size: 160, breathe: 10,
    layers: [
      { hue: 'purple', scale: 1, dx: 0, dy: 0, turn: -75 },
      { hue: 'green', scale: 0.45, dx: 40, dy: -40, turn: 48 },
    ],
  },
]

function pools(rand: () => number): string {
  return POOLS.map((pool, k) => {
    const layers = pool.layers
      .map(l => {
        const d = blob(rand, pool.size * l.scale, 7, 0.22)
        const dir = l.turn < 0 ? 'reverse' : 'normal'
        return (
          `<g transform="translate(${l.dx} ${l.dy})"><g class="swirl" style="animation-duration:${Math.abs(l.turn)}s;animation-direction:${dir}">` +
          `<path class="pl" fill="url(#o${HUES.indexOf(l.hue)})" d="${d}"/></g></g>`
        )
      })
      .join('')
    const last = pool.layers[pool.layers.length - 1]!
    const hx = r0(last.dx - pool.size * last.scale * 0.3)
    const hy = r0(last.dy - pool.size * last.scale * 0.35)
    const shine = `<ellipse class="shine" cx="${hx}" cy="${hy}" rx="${r0(pool.size * last.scale * 0.32)}" ry="${r0(pool.size * last.scale * 0.15)}" transform="rotate(-30 ${hx} ${hy})"/>`
    return (
      `<g class="pool${k}" transform="translate(${pool.x} ${pool.y})">` +
      `<g class="breathe" style="animation-duration:${pool.breathe}s">${layers}${shine}</g></g>`
    )
  }).join('')
}

// ---------------------------------------------------------------- dust

function dust(rand: () => number): string {
  // Specks: one path of round dots per tone and size.
  const tones = ['#c9a8ff', '#9ff5ef', '#b6ffd0', '#e6d6ff']
  const still: string[] = []
  for (const [i, c] of tones.entries()) {
    for (const w of [1.5, 2.6]) {
      let d = ''
      for (let k = 0; k < 4; k++) {
        d += `M${r0(rand() * 1600)} ${r0(rand() * 1000)}h0`
      }
      still.push(`<path stroke="${c}" stroke-width="${w}" stroke-opacity="${r2(0.55 - i * 0.06 - (w > 2 ? 0.15 : 0))}" d="${d}"/>`)
    }
  }
  return `<g class="dust">${still.join('')}</g>`
}

// ---------------------------------------------------------------- scene

function build(): string {
  const rand = rng(41077)
  const arms = ribbons(rand)
  const pool = pools(rand)
  const frags = fragments(rand)
  const stars = dust(rand)
  const dots = constellations(rand)
  const lines = threads(rand)

  const orbs = (Object.keys(TIDE) as Hue[])
    .map(
      h =>
        `<radialGradient id="o${HUES.indexOf(h)}" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="${SHADES[h].edge}"/>` +
        `<stop offset=".35" stop-color="${SHADES[h].top}"/><stop offset=".75" stop-color="${SHADES[h].left}"/>` +
        `<stop offset="1" stop-color="${SHADES[h].right}"/></radialGradient>`,
    )
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
${arms.grads.join('')}${orbs}
<radialGradient id="haze-p" cx="18%" cy="20%" r="55%"><stop offset="0" stop-color="#3a1070" stop-opacity=".55"/><stop offset="1" stop-color="#3a1070" stop-opacity="0"/></radialGradient>
<radialGradient id="haze-j" cx="88%" cy="85%" r="50%"><stop offset="0" stop-color="#065a4c" stop-opacity=".5"/><stop offset="1" stop-color="#065a4c" stop-opacity="0"/></radialGradient>
<radialGradient id="haze-a" cx="85%" cy="10%" r="35%"><stop offset="0" stop-color="#0c4f63" stop-opacity=".35"/><stop offset="1" stop-color="#0c4f63" stop-opacity="0"/></radialGradient>
<radialGradient id="eye" cx="0" cy="0" r="130" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000000"/><stop offset=".55" stop-color="#000000" stop-opacity=".9"/><stop offset="1" stop-color="#000000" stop-opacity="0"/></radialGradient>
<radialGradient id="hush" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#020104" stop-opacity=".82"/><stop offset=".55" stop-color="#020104" stop-opacity=".45"/><stop offset="1" stop-color="#020104" stop-opacity="0"/></radialGradient>
<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#020104" stop-opacity="0"/><stop offset="1" stop-color="#020104" stop-opacity=".7"/></linearGradient>
</defs>
<style>
.spin{transform-origin:0 0;animation:spin 40s linear infinite}
.back{transform-origin:0 0;animation:spin 70s linear infinite reverse}
.dots path{fill:none;stroke-width:7;stroke-linecap:round;animation-timing-function:ease-in-out;animation-iteration-count:infinite}
.drift{transform-origin:0 0;animation-name:spin;animation-timing-function:linear;animation-iteration-count:infinite}
${scatterRules()}
${dots.css}
.th{fill:none;stroke-opacity:.85;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:140 60 30 70;animation-name:run;animation-timing-function:linear;animation-iteration-count:infinite}
.gl{fill:#ffffff;fill-opacity:.55}
.st{fill-opacity:.4;stroke-width:10;stroke-opacity:.28;stroke-linejoin:round}
.faces path{stroke-width:1.2;stroke-opacity:.6;stroke-linejoin:round}
.pg{fill:none;stroke-width:12;stroke-opacity:.45;stroke-linecap:round;stroke-dasharray:70 430;animation-name:run;animation-timing-function:linear;animation-iteration-count:infinite}
.pc{fill:none;stroke-width:3;stroke-opacity:.95;stroke-linecap:round;stroke-dasharray:70 430;animation-name:run;animation-timing-function:linear;animation-iteration-count:infinite}
.fly{transform-origin:0 0;animation-name:fly;animation-timing-function:linear;animation-iteration-count:infinite}
.k{stroke-width:.8;stroke-opacity:.6;stroke-linejoin:round}
${pieceRules()}
.swirl{transform-origin:0 0;animation-name:spin;animation-timing-function:linear;animation-iteration-count:infinite}
.breathe{transform-origin:0 0;animation-name:breathe;animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate}
.pl{fill-opacity:.5}
.shine{fill:#ffffff;fill-opacity:.22}
.dust{fill:none;stroke-linecap:round}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes run{from{stroke-dashoffset:1000}to{stroke-dashoffset:0}}
${flightRules()}
@keyframes rock{from{transform:rotate(-35deg)}to{transform:rotate(35deg)}}
@keyframes breathe{from{transform:scale(.95)}to{transform:scale(1.06)}}
@media (max-aspect-ratio: 1/1){
.fit{transform:scale(.72)}
.pool0{transform:translate(560px,90px) scale(.6)}
.pool1{transform:translate(1060px,930px) scale(.6)}
.pool2{transform:translate(1060px,60px) scale(.5)}
.pool3{transform:translate(560px,960px) scale(.5)}
}
</style>
<rect width="1600" height="1000" fill="#030205"/>
<rect width="1600" height="1000" fill="url(#haze-p)"/>
<rect width="1600" height="1000" fill="url(#haze-j)"/>
<rect width="1600" height="1000" fill="url(#haze-a)"/>
${stars}
<g transform="translate(800 500)"><g class="fit">
<g class="back">${lines}</g>
<g class="spin">
<g>${arms.streams.join('')}</g>
<g class="faces">${arms.faces.join('')}</g>
<g>${arms.glows.join('')}${arms.lines.join('')}</g>
</g>
<circle r="130" fill="url(#eye)"/>
<g>${frags}</g>
</g></g>
${pool}
${dots.svg}
<rect width="1600" height="1000" fill="url(#hush)"/>
<rect width="1600" height="1000" fill="url(#foot)"/>
</svg>`
}

export const SCENE = build()
