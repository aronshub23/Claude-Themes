// The Tidal Fracture backdrop, built once as an SVG string.
//
// Dots on black: an orb of a few thousand particles, seen a little from
// above. It is drawn as rings of latitude, each ring of dots spinning round
// the orb's axis at its own speed, so the clumps in neighbouring rings shear
// past each other: the dots gather in ridges that line up into folds, and the
// folds twist and swirl like a liquid. Each fold has its own hue, stepping on
// down the orb (several purples, bright green, Aegean jade and aqua, purple
// most of all), so as the rings slip past each other the hues cascade. A slow ripple runs down the orb and it
// sways; a few particles drift off its edge and fade; faint specks lie behind.

export const TIDE = {
  purple: '#b26bff',
  violet: '#8a4dff',
  orchid: '#d58cff',
  indigo: '#5b2bd9',
  green: '#4dff88',
  jade: '#14a88c',
  aqua: '#3ee8e0',
} as const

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

// ---------------------------------------------------------------- colour

// The bands, in the order they cascade. Purples take most of them; on black
// the jade is lifted a little so it still glows.
const CASCADE = [
  '#e6bcff', // lavender
  '#d58cff', // orchid
  '#b26bff', // purple
  '#9a4dff', // violet
  '#3ee8e0', // aqua
  '#1fc9a4', // Aegean jade
  '#7a52ff', // blue-violet
  '#c45cff', // magenta-purple
  '#4dff88', // bright green
  '#1fc9a4', // Aegean jade
  '#8a4dff', // deep violet
  '#b26bff', // purple
]

const rgb = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const hex = (c: readonly number[]) => '#' + c.map(v => r0(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
// Toward white, for the brighter specks.
const lighten = (c: string, k: number) => hex(rgb(c).map(v => v + (255 - v) * k))

// ---------------------------------------------------------------- orb

const R = 330
const RINGS = 72
const DOTS = 4100
// How far above the orb we look from: a ring's depth is squeezed to this.
const TILT = 0.34
const COS_TILT = Math.sqrt(1 - TILT * TILT)
// The folds: three ridges of dots round every ring, lined up from ring to
// ring along a twisting line, so they read as folds across the orb.
const RIDGES = 3
const twist = (lat: number) => 3.2 * lat + 1.4 * Math.sin(2.3 * lat)

// The ripple down the orb: twelve steps of delay, repeating down the rings.
const RIPPLE = Array.from({ length: 12 }, (_, k) => `.b${k}{animation-delay:${r1(-k * 0.66)}s}`).join('')

// One path of round dots from points, each step relative to the last, so
// thousands of dots stay short.
function dotsD(pts: readonly (readonly [number, number, ...number[]])[]): string {
  let d = ''
  let px = 0
  let py = 0
  for (const [i, [x, y]] of pts.entries()) {
    const qx = r0(x)
    const qy = r0(y)
    d += i === 0 ? `M${qx} ${qy}h0` : `m${qx - px} ${qy - py}h0`
    px = qx
    py = qy
  }
  return d
}

function orb(rand: () => number): string {
  const lats: number[] = []
  let sum = 0
  for (let i = 0; i < RINGS; i++) {
    const lat = Math.PI / 2 - ((i + 0.5) / RINGS) * Math.PI
    lats.push(lat)
    sum += Math.cos(lat)
  }

  const out: string[] = []
  for (const [i, lat] of lats.entries()) {
    const a = R * Math.cos(lat)
    const y = -R * Math.sin(lat) * COS_TILT + (rand() - 0.5) * 6
    // Each ring leans a little differently, so the rings don't stack into
    // stripes.
    const tilt = r2(TILT * (0.75 + rand() * 0.5))
    const count = Math.max(6, r0((DOTS * Math.cos(lat)) / sum))
    const down = i / RINGS

    const ph = twist(lat)
    const byColour = new Map<string, [number, number, number][]>()
    const bright: [number, number, number][] = []
    let made = 0
    while (made < count) {
      const l = rand() * Math.PI * 2
      const th = RIDGES * l + ph
      // Dense along a ridge, nearly empty between.
      const w = Math.pow(0.5 + 0.5 * Math.sin(th), 3) + 0.03
      if (rand() > w) {
        continue
      }
      made++
      // A shell with some depth, not a thin skin.
      const rr = a * (1 + (rand() - 0.5) * 0.22) + (rand() - 0.5) * 14
      const p: [number, number, number] = [rr * Math.cos(l), rr * Math.sin(l), l]
      if (rand() < 0.1) {
        bright.push(p)
        continue
      }
      // Each fold its own hue, the hues stepping on down the orb, so the
      // colours cascade into one another as the rings slip past.
      const ridge = Math.floor((th + Math.PI / 2) / (Math.PI * 2))
      const c = CASCADE[(((ridge * 5 + Math.floor(down * 7)) % CASCADE.length) + CASCADE.length) % CASCADE.length]!
      const list = byColour.get(c) ?? []
      list.push(p)
      byColour.set(c, list)
    }

    const paths: string[] = []
    for (const [c, list] of byColour) {
      list.sort((p, q) => p[2] - q[2])
      paths.push(`<path stroke="${c}" d="${dotsD(list)}"/>`)
    }
    bright.sort((p, q) => p[2] - q[2])
    paths.push(`<path class="hi" d="${dotsD(bright)}"/>`)

    // Each ring's own speed, in degrees a second: a smooth swing down the
    // orb, so neighbours drift apart slowly and far-off rings quickly. Kept
    // slow enough at the front that dense dots never pass a spot fast enough
    // to read as flicker.
    const speed = 1.9 + 1.5 * Math.sin(2.4 * lat + 0.8) + (rand() - 0.5) * 0.15
    // Every ring starts where it was drawn, so the folds begin whole and the
    // differing speeds then twist and churn them.
    const turn = r0(360 / speed)
    out.push(
      `<g transform="translate(0 ${r1(y)}) scale(1 ${tilt})">` +
        `<g class="br b${i % 12}">` +
        `<g class="rg" style="animation-duration:${turn}s">` +
        paths.join('') +
        `</g></g></g>`,
    )
  }
  return out.join('')
}

// ---------------------------------------------------------------- loose

// Particles drifting off the orb's edge and fading, a handful at a time.
function shed(rand: () => number): string {
  const out: string[] = []
  const groups = 16
  for (let g = 0; g < groups; g++) {
    const pts: [number, number][] = []
    for (let k = 0; k < 9; k++) {
      const a = rand() * Math.PI * 2
      const r = R * (0.92 + rand() * 0.14)
      pts.push([r * Math.cos(a), r * Math.sin(a) * COS_TILT])
    }
    pts.sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]))
    const dur = r1(10 + rand() * 8)
    out.push(
      `<path class="sh" stroke="${CASCADE[(g * 5) % CASCADE.length]}" style="animation-duration:${dur}s;animation-delay:${r1(-rand() * dur)}s" d="${dotsD(pts)}"/>`,
    )
  }
  return out.join('')
}

// Faint specks far behind.
function dust(rand: () => number): string {
  const tones = ['#c9a8ff', '#9ff5ef', '#b6ffd0']
  return tones
    .map((c, i) => {
      const pts: [number, number][] = []
      for (let k = 0; k < 18; k++) {
        pts.push([rand() * 1600, rand() * 1000])
      }
      return `<path stroke="${c}" stroke-opacity="${r2(0.4 - i * 0.08)}" d="${dotsD(pts)}"/>`
    })
    .join('')
}

// ---------------------------------------------------------------- scene

function build(): string {
  const rand = rng(41077)
  const rings = orb(rand)
  const loose = shed(rand)
  const specks = dust(rand)

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<radialGradient id="glow" cx="800" cy="500" r="460" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5a2ab0" stop-opacity=".16"/><stop offset=".6" stop-color="#3a1a80" stop-opacity=".07"/><stop offset="1" stop-color="#3a1a80" stop-opacity="0"/></radialGradient>
<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset=".78" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".6"/></linearGradient>
</defs>
<style>
path{fill:none;stroke-linecap:round}
.dust path{stroke-width:1.6}
.orb path{stroke-width:4.6;stroke-opacity:.68;vector-effect:non-scaling-stroke}
.orb .hi{stroke:${lighten('#e6bcff', 0.5)};stroke-width:2.6;stroke-opacity:.95}
.rg{transform-origin:0 0;animation-name:spin;animation-timing-function:linear;animation-iteration-count:infinite}
.br{transform-origin:0 0;animation:breathe 8s ease-in-out infinite alternate}
${RIPPLE}
.sway{transform-origin:0 0;animation:sway 26s ease-in-out infinite alternate}
.sh{stroke-width:2.2;opacity:0;transform-origin:0 0;animation-name:shed;animation-timing-function:ease-out;animation-iteration-count:infinite}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes breathe{from{transform:scale(.97)}to{transform:scale(1.035)}}
@keyframes sway{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes shed{0%{transform:scale(1);opacity:0}15%{opacity:.75}100%{transform:scale(1.55);opacity:0}}
@media (max-aspect-ratio: 1/1){.fit{transform:scale(.66)}}
</style>
<rect width="1600" height="1000" fill="#020103"/>
<g class="dust">${specks}</g>
<rect width="1600" height="1000" fill="url(#glow)"/>
<g transform="translate(800 500)"><g class="fit">
<g class="sway"><g class="orb">${rings}</g></g>
<g>${loose}</g>
</g></g>
<rect width="1600" height="1000" fill="url(#foot)"/>
</svg>`
}

export const SCENE = build()
