import type { ThemeMessageRule, ThemeSetArgs, ThemeSound, ThemeStyle } from 'claude-code'

import type { Look } from './look.js'

import { makeColors } from '../make-colors.js'
import { SCENE, TIDE } from './tidal-scene.js'

// Night only, on near-black with a violet cast: purple leads, with bright
// green, Aegean jade and aqua beside it.
const { theme, problems } = makeColors({
  label: 'Tidal Fracture',
  only: 'dark',
  roles: {
    accent: TIDE.purple,
    success: TIDE.green,
    danger: '#ff4f7b',
    warning: '#ffb347',
    pro: TIDE.aqua,
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#050308',
        'surface-1': '#0a0710',
        'surface-2': '#0e0a16',
        'surface-3': '#120d1b',
        'text-primary': '#f3eefe',
        'text-secondary': '#cfc5e6',
        'text-muted': '#a69bc4',
      },
    },
    git: {
      added: TIDE.green,
      removed: '#ff4f7b',
      modified: TIDE.aqua,
      merged: TIDE.orchid,
      conflicting: '#ffb347',
    },
  },
})

type Hex = `#${string}`
type Dot = readonly [x: number, y: number, r: number, color: Hex]

// The message box, on a 64-unit square cut nine ways at 22 units, so the
// corners keep their size and the edges stretch to fit any message.
const BODY = 'M16 0H48A16 16 0 0 1 64 16V48A16 16 0 0 1 48 64H16A16 16 0 0 1 0 48V16A16 16 0 0 1 16 0Z'
// Glass: a faint sheen across the top and a thin inner rim.
const SHEEN = 'M16 0H48A16 16 0 0 1 64 16V22H0V16A16 16 0 0 1 16 0Z'
const INNER = 'M16 3H48A13 13 0 0 1 61 16V48A13 13 0 0 1 48 61H16A13 13 0 0 1 3 48V16A13 13 0 0 1 16 3Z'

// The rim in twelve pieces, clockwise from the top-left corner, each in its
// own hue, so the colours cascade round the box as they do round the orb.
const RIM = [
  'M.75 16A15.25 15.25 0 0 1 16 .75',
  'M16 .75H32',
  'M32 .75H48',
  'M48 .75A15.25 15.25 0 0 1 63.25 16',
  'M63.25 16V32',
  'M63.25 32V48',
  'M63.25 48A15.25 15.25 0 0 1 48 63.25',
  'M48 63.25H32',
  'M32 63.25H16',
  'M16 63.25A15.25 15.25 0 0 1 .75 48',
  'M.75 48V32',
  'M.75 32V16',
]

const dot = ([x, y, s]: Dot, r = s * 1.6) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

function glassBox(body: Hex, hues: readonly Hex[], dots: readonly Dot[]): ThemeMessageRule['fill'] {
  return {
    vector: {
      viewBox: 64,
      slice: 22,
      paths: [
        { d: BODY, color: body },
        { d: SHEEN, color: '#ffffff0a' },
        { d: INNER, color: '#ffffff12', strokeWidth: 0.75 },
        ...RIM.map((d, i) => ({ d, color: hues[i % hues.length]!, strokeWidth: 1.5 })),
        ...dots.map(one => ({ d: dot(one), color: one[3] })),
      ],
    },
  }
}

// Replies: violet-black glass, the rim mostly purples with aqua, jade and
// green round the lower right; a little cloud of particles in the top-right
// corner and a trail of them leaving the bottom-left.
const REPLY = glassBox(
  '#0e0919',
  ['#d58cff', '#c45cff', '#b26bff', '#9a4dff', '#7a52ff', '#3ee8e0', '#1fc9a4', '#4dff88', '#3ee8e0', '#7a52ff', '#9a4dff', '#b26bff'],
  [
    [46, 6, 1.3, '#d58cff'],
    [50, 5, 1, '#b26bff'],
    [53, 8, 1.4, '#3ee8e0'],
    [49, 10, 0.9, '#9a4dff'],
    [56, 11, 1.1, '#4dff88'],
    [52, 13, 0.8, '#1fc9a4'],
    [45, 11, 0.7, '#e6bcff'],
    [8, 52, 0.9, '#7a52ff'],
    [11, 56, 1.1, '#b26bff'],
    [15, 58, 0.7, '#3ee8e0'],
  ],
)

// Yours: deep teal-black glass, the cascade turned round (aqua, jade and
// green, through to the purples), particles gathering in the top-left corner.
const YOURS = glassBox(
  '#061519',
  ['#3ee8e0', '#2fd9c4', '#1fc9a4', '#4dff88', '#1fc9a4', '#3ee8e0', '#7a52ff', '#9a4dff', '#b26bff', '#c45cff', '#7a52ff', '#3ee8e0'],
  [
    [18, 6, 1.3, '#4dff88'],
    [14, 5, 1, '#3ee8e0'],
    [11, 8, 1.4, '#b26bff'],
    [15, 10, 0.9, '#1fc9a4'],
    [8, 11, 1.1, '#d58cff'],
    [12, 13, 0.8, '#3ee8e0'],
    [56, 52, 0.9, '#1fc9a4'],
    [53, 56, 1.1, '#4dff88'],
  ],
)

// A tool row: a slim dark capsule with a violet rim and a short trail of
// particles at its left end.
const CAPSULE: ThemeMessageRule['fill'] = {
  vector: {
    viewBox: 32,
    slice: 11,
    paths: [
      { d: 'M8 0H24A8 8 0 0 1 32 8V24A8 8 0 0 1 24 32H8A8 8 0 0 1 0 24V8A8 8 0 0 1 8 0Z', color: '#0a0713' },
      { d: 'M8 .5H24A7.5 7.5 0 0 1 31.5 8V24A7.5 7.5 0 0 1 24 31.5H8A7.5 7.5 0 0 1 .5 24V8A7.5 7.5 0 0 1 8 .5Z', color: '#7a52ffaa', strokeWidth: 1 },
      { d: dot([5, 9, 1.4, '#3ee8e0']), color: '#3ee8e0' },
      { d: dot([8.5, 6.5, 0.9, '#b26bff']), color: '#b26bff' },
      { d: dot([5.5, 23, 1, '#4dff88']), color: '#4dff88' },
    ],
  },
}

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 1.2, color: TIDE.orchid },
  UserMessage: {
    color: '#e6fffb',
    backgroundColor: '#061519',
    fill: YOURS,
    paddingX: 20,
    paddingY: 15,
    shadow: { x: 0, y: 0, blur: 22, color: '#3ee8e033' },
  },
  AssistantMessage: {
    color: '#f1ebff',
    backgroundColor: '#0e0919',
    fill: REPLY,
    paddingX: 22,
    paddingY: 18,
    shadow: { x: 0, y: 0, blur: 26, color: '#b26bff38' },
  },
  ToolUse: {
    color: '#8ff5f0',
    fontFamily: ['code'],
    backgroundColor: '#0a0713',
    fill: CAPSULE,
    paddingLeft: 16,
    paddingRight: 12,
    paddingY: 5,
  },
}

// Deep water: a slow swelling drone, a low current, and droplets falling now
// and then. Cues are bubbles and drops.
const SOUND: ThemeSound = {
  ambience: {
    reverb: 0.45,
    layers: [
      { wave: 'sine', notes: ['D2', 'A2'], drone: true, gain: 0.07, tremolo: { hz: 0.12, depth: 0.35 }, filter: { type: 'lowpass', hz: 300 } },
      { wave: 'brown', drone: true, gain: 0.07, filter: { type: 'lowpass', hz: 380, to: 650 } },
      { wave: 'bell', notes: ['D6', 'F6', 'A6', 'C7', 'E7'], scatter: 0.18, gain: 0.025, attack: 0.005, release: 1.2 },
    ],
  },
  cues: {
    send: { layers: [{ wave: 'sine', notes: ['A4'], glide: 12, gain: 0.12, attack: 0.01, release: 0.18 }] },
    tool: { layers: [{ wave: 'sine', notes: ['E6'], glide: 5, gain: 0.06, release: 0.06 }] },
    done: { reverb: 0.5, layers: [{ wave: 'bell', notes: ['D5', 'F5', 'A5', 'D6'], step: 0.08, gain: 0.1, release: 0.9 }] },
    ask: { layers: [{ wave: 'triangle', notes: ['A5', 'D6'], step: 0.1, gain: 0.08, release: 0.2 }] },
    error: { layers: [{ wave: 'triangle', notes: ['D3'], glide: -7, gain: 0.12, release: 0.5, filter: { type: 'lowpass', hz: 900 } }] },
    compact: { layers: [{ wave: 'pink', gain: 0.09, attack: 0.08, release: 0.7, filter: { type: 'lowpass', hz: 1400, to: 250 } }] },
    click: { layers: [{ wave: 'bell', notes: ['D5', 'E5', 'F5', 'A5', 'C6', 'D6'], gain: 0.08, release: 0.4 }] },
  },
}

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'tidal-fracture', glass: { blur: 3, tint: '#050308', opacity: 0.45 } },
}

export const LOOK: Look = {
  id: 'tidal-fracture',
  name: 'Tidal Fracture',
  summary: 'a swirling orb of particles on black in cascading purples, bright green, jade and aqua (dark)',
  base: BASE,
  style: STYLE,
  sound: SOUND,
  sceneId: 'tidal-fracture',
  scene: SCENE,
  alt: 'A slowly turning orb of glowing particles on black, its surface folding and swirling like liquid in bands of purple, green, jade and aqua',
  problems,
}
