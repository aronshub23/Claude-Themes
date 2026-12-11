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

// A rounded body, soft as a droplet, and its outline.
const BODY = 'M18 0H46A18 18 0 0 1 64 18V46A18 18 0 0 1 46 64H18A18 18 0 0 1 0 46V18A18 18 0 0 1 18 0Z'
const RIM = 'M18 0.75H46A17.25 17.25 0 0 1 63.25 18V46A17.25 17.25 0 0 1 46 63.25H18A17.25 17.25 0 0 1 0.75 46V18A17.25 17.25 0 0 1 18 0.75Z'

// Your messages: deep jade glass with an aqua rim and a green drop in the
// lower-left corner.
const pool: ThemeMessageRule['fill'] = {
  vector: {
    viewBox: 64,
    slice: 20,
    paths: [
      { d: BODY, color: '#071a1a' },
      { d: RIM, color: '#3ee8e0aa', strokeWidth: 1.25 },
      { d: 'M10 44C10 44 6 50 6 53A4 4 0 0 0 14 53C14 50 10 44 10 44Z', color: TIDE.green },
    ],
  },
}

// Replies: violet-black glass with a purple rim, and a broken block of three
// tiny cubes in the top-right corner.
function shard(fill: Hex, line: Hex): ThemeMessageRule['fill'] {
  return {
    vector: {
      viewBox: 64,
      slice: 20,
      paths: [
        { d: BODY, color: fill },
        { d: RIM, color: line, strokeWidth: 1.25 },
        { d: 'M44 4H47.5V7.5H44Z', color: TIDE.aqua },
        { d: 'M49 4H52.5V7.5H49Z', color: TIDE.purple },
        { d: 'M50 9.5H53.5V13H50Z', color: TIDE.green },
      ],
    },
  }
}

const STYLE: ThemeStyle = {
  Heading: { fontWeight: 'bold', letterSpacing: 0.5, color: TIDE.orchid },
  UserMessage: {
    color: '#e8fffb',
    backgroundColor: '#071a1a',
    fill: pool,
    paddingX: 18,
    paddingY: 14,
    shadow: { x: 0, y: 0, blur: 20, color: '#3ee8e02e' },
  },
  AssistantMessage: {
    color: '#f3eefe',
    backgroundColor: '#110a1f',
    fill: shard('#110a1f', '#b26bffaa'),
    paddingX: 18,
    paddingY: 14,
    shadow: { x: 0, y: 0, blur: 22, color: '#b26bff2e' },
  },
  ToolUse: {
    color: '#8ff5f0',
    fontFamily: ['code'],
    backgroundColor: '#08060df2',
    borderColor: TIDE.violet,
    borderWidth: 1,
    radius: 10,
    paddingX: 10,
    paddingY: 4,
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
  backdrop: { scene: 'tidal-fracture', glass: { blur: 8, tint: '#050308', opacity: 0.62 } },
}

export const LOOK: Look = {
  id: 'tidal-fracture',
  name: 'Tidal Fracture',
  summary: 'a fast liquid vortex of drifting dots and breaking blocks on black, purples with bright green, jade and aqua (dark)',
  base: BASE,
  style: STYLE,
  sound: SOUND,
  sceneId: 'tidal-fracture',
  scene: SCENE,
  alt: 'A swirling vortex of liquid streams in purple, jade, aqua and green, with glowing dots gathering into shapes and scattering, and blocks and droplets flying toward you',
  problems,
}
