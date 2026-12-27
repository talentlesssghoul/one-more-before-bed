import * as T from 'three'
import {
  box,
  can,
  cream,
  ell,
  glow,
  group,
  ink,
  lit,
  mesh,
  metal,
  pack,
  pipe,
  ring,
  rod,
  star,
  tex,
  tau,
  type XYZ,
} from '../clay'
import type { Thing } from './recipe'
import type { Palette } from './miniatures'

// The things a person named on their card, as objects of clay: a book, a record,
// a poster, an arcade cabinet, a gramophone. Words only, set in the game's own
// type. No covers, logos or artwork, and nothing here is ever saved or sent.
const brass = metal('#d88a3d'),
  night = '#191834'
const DPU = 260
type Style = { color: string; font: 'Story' | 'Round'; max: number; lines: number; upper?: boolean }

function wrap(c: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? line + ' ' + word : word
    if (line && c.measureText(next).width > width) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}
// The largest size at which every word fits the box.
function write(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  s: Style,
) {
  const copy = s.upper ? text.toUpperCase() : text
  const face = (px: number) => (s.font === 'Story' ? 'italic 600 ' : '500 ') + px + 'px ' + s.font + ', sans-serif'
  let px = s.max,
    lines: string[] = []
  for (; px > 9; px *= 0.94) {
    c.font = face(px)
    lines = wrap(c, copy, w)
    if (
      lines.length <= s.lines &&
      lines.length * px * 1.09 <= h &&
      lines.every((l) => c.measureText(l).width <= w)
    )
      break
  }
  c.fillStyle = s.color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * px * 1.09, w))
}
function sheet(
  p: T.Object3D,
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void,
  power = 0,
) {
  const W = Math.round(w * DPU),
    H = Math.round(h * DPU)
  const map = tex(W, H, (c) => draw(c, W, H))
  map.anisotropy = 8
  const material = power
    ? new T.MeshBasicMaterial({ map, color: new T.Color(power, power, power) })
    : new T.MeshStandardMaterial({ map, roughness: 0.78, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.62 })
  return mesh(p, new T.PlaneGeometry(w, h), material)
}
const pickOf = (text: string, n: number) => [...text].reduce((a, c) => (a * 31 + c.codePointAt(0)!) >>> 0, 7) % n

function books(p: T.Group, list: Thing[], b: Palette) {
  const cloth = [b.rose, b.leaf, b.roof, '#a5364d'],
    h = 0.4
  list.forEach((t, i) => {
    const w = 2.02 - 0.13 * i
    const a = group(p, i % 2 ? 0.06 : -0.05, 0.22 + (list.length - 1 - i) * (h + 0.012), 0)
    a.rotation.y = [0.05, -0.09, 0.07][i % 3]
    const c = cloth[(i + pickOf(t.text, 4)) % 4]
    box(a, '#ffe3bb', 0, 0, -0.06, w - 0.09, h - 0.1, 1.09, 0.02)
    for (const s of [-1, 1]) box(a, c, 0, s * (h / 2 - 0.026), -0.04, w, 0.05, 1.18, 0.02)
    box(a, c, 0, 0, 0.53, w, h, 0.09, 0.035)
    for (const s of [-1, 1]) box(a, brass, s * (w / 2 - 0.12), 0, 0.538, 0.026, h - 0.02, 0.092)
    const spine = sheet(a, w - 0.32, h - 0.06, (q, W, H) => {
      q.fillStyle = c
      q.fillRect(0, 0, W, H)
      write(q, short(t.text), W / 2, H * 0.53, W * 0.97, H * 0.96, { color: '#fff4db', font: 'Story', max: H * 0.8, lines: 2 })
    })
    spine.position.z = 0.579
  })
}
function record(p: T.Group, t: Thing, b: Palette) {
  const a = group(p, -0.17, 0.79, 0)
  a.rotation.x = -0.07
  const back = pickOf(t.text, 3)
  const c = [b.rose, b.roof, '#e9b45f'][back],
    word = back === 2 ? '#3a1734' : '#fff4db'
  const disc = group(a, 0.56, 0.02, -0.05)
  can(disc, night, 0, 0, 0, 0.7, 0.7, 0.05, 48).rotation.x = Math.PI / 2
  for (let i = 0; i < 7; i++) ring(disc, '#4d405e', 0, 0, 0.026, 0.34 + 0.05 * i, 0.007)
  can(disc, c, 0, 0, 0.005, 0.25, 0.25, 0.06, 28).rotation.x = Math.PI / 2
  box(a, c, 0, 0, 0.03, 1.5, 1.5, 0.07, 0.02)
  sheet(a, 1.42, 1.42, (q, W, H) => {
    q.fillStyle = c
    q.fillRect(0, 0, W, H)
    q.strokeStyle = word
    q.lineWidth = 3
    q.globalAlpha = 0.24
    for (let i = 1; i < 9; i++) {
      q.beginPath()
      q.arc(W * 0.5, H * 1.02, i * W * 0.088, Math.PI, 0)
      q.stroke()
    }
    q.globalAlpha = 1
    write(q, short(t.text), W / 2, H * 0.42, W * 0.88, H * 0.72, { color: word, font: 'Story', max: H * 0.29, lines: 4 })
  }).position.z = 0.068
}
function poster(p: T.Group, t: Thing, b: Palette) {
  const a = group(p, 0, 1.13, 0)
  for (const s of [-1, 1]) rod(a, brass, 0.034, [s * 0.52, -1.12, -0.05], [s * 0.52, 1.02, -0.05])
  box(a, brass, 0, 0.99, 0, 1.44, 0.07, 0.09, 0.02)
  box(a, brass, 0, -0.86, 0, 1.44, 0.07, 0.09, 0.02)
  const k = pickOf(t.text, 3)
  const sky = ['#2a1238', '#fff0d2', '#8f2140'][k],
    sun = ['#ff8a5c', '#d8344f', '#ffc56b'][k],
    word = k === 1 ? '#321231' : '#fff4db'
  box(a, sky, 0, 0.065, -0.005, 1.33, 1.8, 0.03)
  sheet(a, 1.31, 1.78, (q, W, H) => {
    q.fillStyle = sky
    q.fillRect(0, 0, W, H)
    q.fillStyle = sun
    q.beginPath()
    q.arc(W / 2, H * 0.3, W * 0.27, 0, tau)
    q.fill()
    q.fillStyle = sky
    for (let i = 0; i < 4; i++) q.fillRect(0, H * (0.31 + i * 0.045), W, 3 + i * 4)
    q.strokeStyle = word
    q.globalAlpha = 0.5
    q.lineWidth = 3
    q.strokeRect(W * 0.05, W * 0.05, W * 0.9, H - W * 0.1)
    q.globalAlpha = 1
    write(q, short(t.text), W / 2, H * 0.72, W * 0.84, H * 0.4, { color: word, font: 'Round', max: H * 0.17, lines: 4, upper: true })
  }).position.set(0, 0.065, 0.016)
  star(a, lit(b.spark, 1.9), 0, 1.13, 0, 0.12, 5)
}
function arcade(p: T.Group, t: Thing, b: Palette) {
  const a = group(p)
  box(a, b.roof, 0, 0.98, -0.12, 1.5, 1.96, 0.82, 0.09)
  for (const s of [-1, 1]) box(a, b.rose, s * 0.77, 1.02, -0.02, 0.07, 2.02, 1.02, 0.03)
  box(a, ink, 0, 1.4, 0.28, 1.4, 1.08, 0.08, 0.03)
  const screen = sheet(
    a,
    1.32,
    1,
    (q, W, H) => {
      const g = q.createLinearGradient(0, 0, 0, H)
      g.addColorStop(0, '#0c1030')
      g.addColorStop(1, '#3b1553')
      q.fillStyle = g
      q.fillRect(0, 0, W, H)
      write(q, short(t.text), W / 2, H * 0.45, W * 0.88, H * 0.66, { color: b.spark, font: 'Round', max: H * 0.34, lines: 3, upper: true })
      // A row of small invaders of our own, then scan lines.
      q.fillStyle = b.rose
      for (let i = 0; i < 5; i++)
        for (const [x, y] of [[0, 1], [1, 0], [1, 1], [2, 1], [3, 0], [3, 1], [4, 1], [0, 2], [4, 2]])
          q.fillRect(W * (0.17 + i * 0.145) + x * 7, H * 0.86 + y * 7, 6, 6)
      q.fillStyle = '#0a0c2540'
      for (let y = 0; y < H; y += 5) q.fillRect(0, y, W, 2)
    },
    1.25,
  )
  screen.position.set(0, 1.4, 0.325)
  box(a, b.rose, 0, 0.77, 0.42, 1.5, 0.14, 0.56, 0.05).rotation.x = 0.14
  rod(a, cream, 0.034, [-0.4, 0.8, 0.45], [-0.4, 1.0, 0.45])
  ell(a, '#e2263a', -0.4, 1.03, 0.45, 0.09)
  for (let i = 0; i < 3; i++) can(a, [b.leaf, '#ffc45e', '#fff1cc'][i], 0.12 + i * 0.2, 0.86, 0.46, 0.065, 0.065, 0.06, 14)
  box(a, ink, 0, 0.36, 0.3, 0.42, 0.3, 0.03)
  box(a, lit('#ffc45e', 1.4), 0, 0.4, 0.32, 0.2, 0.03, 0.02)
  glow(p, b.spark, 0, 1.4, 0.4, 2.5, 0.2)
}
function song(p: T.Group, t: Thing, b: Palette, spins: ((t: number) => void)[]) {
  const a = group(p)
  box(a, '#6f3348', 0, 0.3, 0, 1.9, 0.6, 1.1, 0.07)
  for (const y of [0.03, 0.58]) box(a, brass, 0, y, 0, 1.95, 0.06, 1.14, 0.025)
  sheet(a, 1.76, 0.46, (q, W, H) => {
    q.fillStyle = '#fff0d2'
    q.fillRect(0, 0, W, H)
    const top = t.by ? 0.38 : 0.52
    write(q, short(t.text), W / 2, H * top, W * 0.95, H * (t.by ? 0.62 : 0.9), { color: '#3a1734', font: 'Story', max: H * 0.52, lines: t.by ? 1 : 2 })
    if (t.by) write(q, t.by, W / 2, H * 0.82, W * 0.9, H * 0.3, { color: '#a5364d', font: 'Round', max: H * 0.23, lines: 1 })
  }).position.set(0, 0.305, 0.556)
  const plate = group(p, -0.2, 0.66, 0)
  can(plate, night, 0, 0, 0, 0.5, 0.5, 0.05, 40)
  for (let i = 0; i < 4; i++) ring(plate, '#4d405e', 0, 0.026, 0, 0.25 + 0.06 * i, 0.007).rotation.x = Math.PI / 2
  can(plate, b.rose, 0, 0.005, 0, 0.18, 0.18, 0.06, 24)
  ell(plate, cream, 0.1, 0.04, 0.06, 0.03)
  pack(plate)
  spins.push((time) => (plate.rotation.y = -time * 1.5))
  pipe(a, brass, 0.06, [[0.72, 0.6, -0.3], [0.86, 1.02, -0.34], [0.62, 1.36, -0.3], [0.3, 1.42, -0.16]])
  const bell = new T.LatheGeometry(
    ([[0.05, 0], [0.09, 0.2], [0.17, 0.4], [0.3, 0.55], [0.5, 0.67], [0.62, 0.7], [0.585, 0.715], [0.48, 0.7], [0.28, 0.585], [0.15, 0.43], [0.06, 0.2]] as const).map(
      ([r, y]) => new T.Vector2(r, y),
    ),
    36,
  )
  const horn = group(a, 0.32, 1.42, -0.18)
  horn.rotation.set(0.9, 0, 0.72, 'YXZ')
  mesh(horn, bell, metal('#f19131'))
  ring(horn, lit('#ffd675', 1.1), 0, 0.705, 0, 0.61, 0.022).rotation.x = Math.PI / 2
}

// A subtitle makes the words tiny. The object carries the name, the caption the whole title.
export function short(text: string) {
  const [head] = text.split(/(?<=\S)(?::\s|\.\s| [(—–] ?)/)
  return text.length > 18 && head.length > 2 ? head : text
}

export type Stand = { root: T.Group; things: Thing[]; size: number; update: (t: number) => void }
export function stand(p: T.Object3D, list: Thing[], b: Palette, islet = true): Stand {
  const root = group(p),
    body = group(root),
    spins: ((t: number) => void)[] = []
  const [t] = list
  if (t.kind === 'book') books(body, list, b)
  else if (t.kind === 'record') record(body, t, b)
  else if (t.kind === 'poster') poster(body, t, b)
  else if (t.kind === 'arcade') arcade(body, t, b)
  else song(body, t, b, spins)
  if (islet) {
    can(body, b.leaf, 0, -0.1, -0.05, 1.12, 0.98, 0.2, 22)
    can(body, b.roof, 0, -0.5, -0.05, 0.96, 0.3, 0.62, 9)
    for (let i = 0; i < 9; i++) {
      const a = (i * tau) / 9 + 0.2
      ell(body, i % 2 ? b.leaf : '#2f8e6a', Math.sin(a) * 1.02, -0.05, Math.cos(a) * 1.02 - 0.05, 0.2, 0.12, 0.2, 8)
    }
    const drop: XYZ = [0.1, -1.12, 0]
    rod(body, brass, 0.012, [0.1, -0.7, 0], drop, 5)
    star(body, lit(b.spark, 2.2), ...drop, 0.1)
  }
  // Something both people love wears the same blue as the friend's thread.
  if (list.some((x) => x.shared)) {
    ring(body, lit('#7df6ff', 1.9), 0, -0.02, -0.05, 1.2, 0.028, 40).rotation.x = Math.PI / 2
    glow(root, '#2edcff', 0, 0.75, -0.7, 4.2, 0.42)
  }
  pack(body)
  return { root, things: list, size: t.kind === 'poster' ? 2.2 : 1.9, update: (time) => spins.forEach((f) => f(time)) }
}

// One stand per kind first, so a varied card shows its variety, then more of
// whatever the person named most. The rest wait for their turn on a stand.
export function choose(things: Thing[], places: number) {
  const rest = things.slice(),
    stands: Thing[][] = []
  for (const kind of new Set(things.map((t) => t.kind)))
    if (stands.length < places) stands.push(next(rest, kind))
  while (rest.length && stands.length < places) stands.push(next(rest, rest[0].kind))
  return { stands, rest }
}
export function next(rest: Thing[], kind: Thing['kind']) {
  const out: Thing[] = []
  while (out.length < (kind === 'book' ? 3 : 1)) {
    const i = rest.findIndex((t) => t.kind === kind)
    if (i < 0) break
    out.push(...rest.splice(i, 1))
  }
  return out
}
// Titles beside the route. Those already standing on the island come last.
export function along(things: Thing[], places: number) {
  const seen = new Set(choose(things, 5).stands.flat())
  const fresh = [...things.filter((t) => !seen.has(t)), ...seen]
  const byKind = new Map<string, Thing[]>()
  for (const t of fresh) byKind.set(t.kind, [...(byKind.get(t.kind) ?? []), t])
  const out: Thing[] = [...fresh.filter((t) => t.shared)]
  while (out.length < fresh.length)
    for (const q of byKind.values()) {
      const t = q.shift()
      if (t && !out.includes(t)) out.push(t)
    }
  return out.slice(0, places)
}
