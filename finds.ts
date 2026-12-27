import * as T from 'three'
import {
  box,
  can,
  cream,
  ell,
  gold,
  group,
  ink,
  lit,
  mesh,
  metal,
  pack,
  pipe,
  red,
  ring,
  rod,
  star,
  tau,
  v,
  type Paint,
  type XYZ,
} from './clay'
import { rng } from './flight'

// These are small sculptures. Their front faces look down +Z, and the
// hanging rings are separate so the keepsakes can stand loose on the desk.
export function book(p: T.Object3D, c: Paint, cover = true) {
  const g = group(p)
  box(g, '#ffdfb8', 0.01, 0, 0, 0.88, 1.2, 0.235, 0.02)
  for (const s of [-1, 1]) box(g, c, 0, 0, s * 0.128, 0.95, 1.28, 0.058, 0.024)
  box(g, c, -0.443, 0, 0, 0.13, 1.285, 0.32, 0.043)
  for (const y of [-0.5, -0.425, 0.425, 0.5]) box(g, metal(gold), -0.45, y, 0, 0.132, 0.028, 0.327, 0.012)
  if (cover) {
    for (const s of [-1, 1]) {
      box(g, metal(gold), s * 0.38 + 0.045, 0, 0.161, 0.014, 1.115, 0.008)
      box(g, metal(gold), 0.045, s * 0.555, 0.161, 0.766, 0.014, 0.008)
      box(g, metal(gold), 0.04, s * 0.39, 0.161, 0.42, 0.024, 0.009)
    }
    ring(g, metal(gold), 0.04, 0, 0.16, 0.241, 0.013)
    star(g, metal(gold), 0.04, 0, 0.166, 0.208)
    box(g, red, 0.214, -0.686, 0, 0.113, 0.206, 0.017)
  }
  return g
}
export function screen(p: T.Object3D) {
  const g = group(p)
  box(g, '#4a325b', 0, 0, -0.09, 1.42, 1.003, 0.78, 0.17)
  box(g, '#ecc1bb', 0, 0, 0.222, 1.494, 1.104, 0.383, 0.146)
  box(g, ink, -0.104, 0, 0.353, 1.16, 0.926, 0.245, 0.124)
  for (let i = 0; i < 7; i++) {
    box(
      g,
      lit(['#ffeda4', '#5ffbea', '#8a92ec', '#ffa5bc', '#ff6c86', '#fbcc94', '#a481f3'][i], 1.37),
      -0.548 + i * 0.15,
      0,
      0.473,
      0.151,
      i === 0 || i === 6 ? 0.727 : 0.78,
      0.044,
      0.021,
    )
  }
  for (let i = 0; i < 2; i++) {
    const y = 0.219 - i * 0.268
    can(g, ink, 0.565, y, 0.427, 0.09, 0.09, 0.076, 20).rotation.x = 1.57
    box(g, cream, 0.565, y, 0.47, 0.025, 0.121, 0.019).rotation.z = -0.61 + i
  }
  for (let i = 0; i < 4; i++) box(g, '#6d4560', 0.566, -0.218 - 0.042 * i, 0.418, 0.19, 0.012, 0.012)
  for (const s of [-1, 1]) {
    can(g, ink, 0.48 * s, -0.585, 0, 0.083, 0.066, 0.109)
    rod(g, metal('#c69786'), 0.021, [0, 0.477, 0], [s * 0.421, 0.853, 0])
    ell(g, lit('#ffcbb5'), s * 0.421, 0.853, 0, 0.042)
  }
  return g
}
export function vinyl(p: T.Object3D) {
  const g = group(p)
  can(g, '#191834', 0, 0, 0, 0.686, 0.686, 0.076, 54).rotation.x = 1.57
  for (let i = 0; i < 11; i++) ring(g, i % 2 ? '#4d405e' : '#5a506d', 0, 0, 0.042, 0.305 + 0.034 * i, 0.009)
  can(g, '#ff724f', 0, 0, 0.044, 0.277, 0.277, 0.029, 32).rotation.x = 1.57
  ring(g, cream, 0, 0, 0.067, 0.215, 0.017)
  can(g, ink, 0, 0, 0.063, 0.053, 0.053, 0.03, 16).rotation.x = 1.57
  star(g, lit('#fff5be'), 0.33, 0.353, 0.06, 0.135)
  star(g, lit('#fff5be'), 0.44, 0.206, 0.06, 0.041)
  return g
}
export function berry(p: T.Object3D, detail = true) {
  const g = group(p)
  const lathe = new T.LatheGeometry(
    [
      [-0.63, 0.006],
      [-0.56, 0.139],
      [-0.34, 0.321],
      [-0.092, 0.465],
      [0.17, 0.528],
      [0.294, 0.474],
      [0.362, 0.35],
      [0.374, 0.159],
      [0.354, 0.001],
    ].map(([y, r]) => new T.Vector2(r, y)),
    detail ? 32 : 15,
  )
  mesh(g, lathe, metal('#ed2548'))
  if (detail) {
    for (let i = 0; i < 6; i++) {
      const y = -0.453 + i * 0.146,
        r = [0.239, 0.363, 0.431, 0.493, 0.53, 0.499][i],
        n = i < 2 ? 8 : 14
      for (let k = 0; k < n; k++) {
        const a = ((k + (i % 2) * 0.5) * tau) / n
        const seed = ell(g, '#ffe0a0', r * Math.sin(a), y, r * Math.cos(a), 0.018, 0.046, 0.014, 7)
        seed.rotation.order = 'YXZ'
        seed.rotation.set(i === 5 ? 0.45 : -0.41, a, 0.134)
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    const leaf = group(g, 0, 0.357, 0)
    leaf.rotation.y = (i * tau) / 7
    ell(leaf, '#539648', 0, 0, 0.213, 0.115, 0.045, 0.259, 10).rotation.x = 0.23
  }
  can(g, '#306347', 0.034, 0.47, 0, 0.038, 0.081, 0.274, 8).rotation.z = -0.258
  return g
}
export function flower(p: T.Object3D, count = 8) {
  const g = group(p)
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count
    ell(g, cream, 0.324 * Math.sin(a), 0.324 * Math.cos(a), 0, 0.123, 0.254, 0.061, 10).rotation.z = -a
  }
  ell(g, '#ffab21', 0, 0, 0.058, 0.203, 0.203, 0.124, 12)
  return g
}

function fin(parent: T.Object3D, points: [number, number][], color: Paint) {
  const f = new T.Shape()
  f.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i += 2) f.quadraticCurveTo(...points[i], ...points[i + 1])
  f.closePath()
  return mesh(
    parent,
    new T.ExtrudeGeometry(f, {
      depth: 0.012,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.009,
      bevelThickness: 0.009,
    }),
    color,
  )
}
export function fish(p: T.Object3D) {
  const g = group(p)
  const orange = '#ff7832'
  ell(g, orange, 0.12, 0, 0, 0.511, 0.296, 0.207, 22)
  ell(g, '#ffc579', 0.18, -0.11, 0, 0.396, 0.19, 0.187, 16)
  fin(
    g,
    [
      [-0.13, 0.121],
      [-0.19, 0.477],
      [-0.388, 0.468],
      [-0.095, 0.521],
      [0.249, 0.21],
    ],
    '#ff8d4a',
  )
  for (const s of [-1, 1]) {
    const tail = group(g, -0.303, 0, 0)
    tail.rotation.x = (s - 1) * 1.57
    fin(
      tail,
      [
        [0, 0.033],
        [-0.28, 0.37],
        [-0.644, 0.332],
        [-0.46, -0.018],
        [-0.053, -0.046],
      ],
      '#ffa165',
    )
    fin(
      tail,
      [
        [-0.145, 0.07],
        [-0.311, 0.316],
        [-0.619, 0.319],
        [-0.334, 0.228],
        [-0.145, 0.07],
      ],
      '#ffead3',
    )
    ell(g, cream, 0.381, 0.044, s * 0.15, 0.095, 0.098, 0.047)
    ell(g, ink, 0.401, 0.042, s * 0.186, 0.056, 0.06, 0.032, 12)
    ell(g, lit('#ffffff'), 0.42, 0.063, s * 0.214, 0.015)
    const wing = ell(g, '#ff8942', -0.015, -0.074, s * 0.235, 0.236, 0.104, 0.044, 12)
    wing.rotation.set(0, s * 0.39, 0.39)
    for (let k = 0; k < 3; k++)
      ell(g, '#ffedc8', -0.114 + k * 0.124, 0.061, s * (0.184 + k * 0.008), 0.022, 0.04, 0.009, 8)
  }
  ell(g, '#ffb88a', 0.6, -0.041, 0, 0.057, 0.046, 0.07, 12)
  return g
}
export function planet(p: T.Object3D, c: Paint | null = '#9493ff', detail = true) {
  const g = group(p)
  if (c) ell(g, c, 0, 0, 0, 0.489, 0.489, 0.489, 30)
  const tilt = group(g)
  tilt.rotation.z = 0.3
  for (const a of [-0.161, 0.14, 0.26])
    ring(tilt, detail ? '#ffd8a2' : '#da89ad', 0, a, 0, Math.sqrt(0.49 ** 2 - a * a), 0.022).rotation.x =
      1.57
  for (const s of [0.67, 0.712, 0.82])
    ring(tilt, lit('#ffcf82', 1.9), 0, 0, 0, s, s === 0.712 ? 0.036 : 0.012).rotation.x = 1.32
  ell(tilt, lit('#fff3c8', 2), 0.713, 0.028, 0, 0.079)
  return g
}
export function ticket(p: T.Object3D) {
  const g = group(p)
  box(g, cream, 0, 0, 0, 1.55, 0.787, 0.072, 0.048)
  box(g, red, 0, 0.282, 0.046, 1.53, 0.14, 0.011)
  for (let i = 0; i < 6; i++) box(g, ink, 0.37, 0.18 - i * 0.094, 0.047, 0.018, 0.057, 0.012)
  for (let i = 0; i < 11; i++)
    box(g, ink, 0.444 + 0.023 * i, -0.097, 0.047, 0.007 + (i % 3) * 0.004, 0.336, 0.015)
  box(g, '#cb6656', -0.189, -0.202, 0.047, 0.839, 0.023, 0.012)
  for (const x of [-0.58, 0.196]) ell(g, '#cf3d4c', x, -0.201, 0.06, 0.057, 0.057, 0.011, 12)
  box(g, ink, -0.186, 0.005, 0.046, 0.591, 0.026, 0.012)
  for (const s of [-1, 1])
    box(g, ink, 0.073, 0.008 + s * 0.04, 0.059, 0.123, 0.029, 0.011).rotation.z = -s * 0.64
  star(g, red, -0.544, 0.011, 0.067, 0.098)
  return g
}
export function camera(p: T.Object3D) {
  const g = group(p)
  box(g, '#463249', 0, 0, 0, 1.29, 0.838, 0.516, 0.08)
  box(g, '#fbcea3', 0, 0.249, 0.037, 1.314, 0.322, 0.509, 0.06)
  can(g, red, -0.417, 0.449, 0, 0.112, 0.112, 0.097)
  box(g, ink, 0.334, 0.263, 0.31, 0.368, 0.161, 0.048, 0.026)
  for (const [i, c] of [ink, gold, '#322d5b', '#41668b'].entries()) {
    const r = 0.354 - 0.064 * i
    can(g, c, -0.11, -0.042, 0.33 + i * 0.062, r, r, 0.128, 28).rotation.x = 1.57
  }
  ell(g, lit('#efffff', 2), -0.162, 0.029, 0.592, 0.047)
  star(g, lit('#ffeca5'), 0.433, 0.292, 0.36, 0.117)
  return g
}
export function keepsake(parent: T.Object3D, index: number) {
  const m = [
    screen,
    () => book(parent, '#69324d'),
    vinyl,
    fish,
    () => book(parent, '#28675a'),
    berry,
    planet,
    () => book(parent, '#28675a'),
    ticket,
    camera,
  ][index](parent)
  m.rotation.y = -0.13
  return pack(m)
}

export function hook(p: T.Object3D) {
  const g = group(p)
  const steel = metal('#fbce80')
  ring(g, steel, 0, 0.36, 0, 0.108, 0.04, 25)
  const pts: XYZ[] = [
    [0, 0.264, 0],
    [0, 0, 0],
    [0, -0.19, 0],
    [0.083, -0.323, 0],
    [0.214, -0.349, 0],
    [0.34, -0.287, 0],
    [0.391, -0.103, 0],
  ]
  pipe(g, steel, 0.043, pts)
  can(g, lit('#ffe991', 1.7), 0.39, -0.06, 0, 0.001, 0.072, 0.158, 12)
  for (let i = 0; i < 4; i++) can(g, red, 0, 0.163 + 0.031 * i, 0, 0.071, 0.071, 0.033, 12)
  return pack(g)
}

// A tube with constant topology. Each update parallel-transports the radial axes.
export class Thread {
  tube: T.Mesh<T.BufferGeometry, T.Material>
  points: T.Vector3[]
  sides = 12
  constructor(
    p: T.Object3D,
    color: string,
    public width = 0.028,
    segments = 34,
    intensity = 1.6,
  ) {
    const geo = new T.BufferGeometry(),
      idx = []
    this.points = Array.from({ length: segments + 1 }, () => v())
    for (let i = 0; i < segments; i++)
      for (let j = 0; j < this.sides; j++) {
        const a = i * this.sides + j,
          b = i * this.sides + ((j + 1) % this.sides)
        idx.push(a, b, a + this.sides, b, b + this.sides, a + this.sides)
      }
    geo.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array((segments + 1) * this.sides * 3), 3).setUsage(
        T.DynamicDrawUsage,
      ),
    )
    geo.setIndex(idx)
    this.tube = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(intensity), side: T.DoubleSide }),
    )
    this.tube.frustumCulled = false
    p.add(this.tube)
  }
  update(fn: (a: T.Vector3, t: number) => void) {
    const ps = this.points,
      n = ps.length - 1,
      dx = v(),
      u = v(1, 0, 0),
      w = v()
    ps.forEach((p, i) => fn(p, i / n))
    const pos = this.tube.geometry.attributes.position
    for (let i = 0; i <= n; i++) {
      dx.subVectors(ps[Math.min(i + 1, n)], ps[Math.max(i - 1, 0)]).normalize()
      if (Math.abs(dx.dot(u)) > 0.999) u.set(0, 1, 0)
      w.crossVectors(dx, u).normalize()
      u.crossVectors(w, dx).normalize()
      for (let j = 0; j < this.sides; j++) {
        const t = (j * tau) / this.sides,
          a = Math.cos(t) * this.width,
          b = Math.sin(t) * this.width
        pos.setXYZ(
          i * this.sides + j,
          ps[i].x + u.x * a + w.x * b,
          ps[i].y + u.y * a + w.y * b,
          ps[i].z + u.z * a + w.z * b,
        )
      }
    }
    pos.needsUpdate = true
  }
}
export function yarn(p: T.Object3D) {
  const g = group(p),
    r = rng(58)
  ell(g, red, 0, 0, 0, 0.253)
  for (let i = 0; i < 34; i++)
    ring(
      g,
      ['#e4203b', '#ff4356', '#bd1835', '#ff604b'][i % 4],
      0,
      0,
      0,
      0.25 + r() * 0.01,
      0.011,
      26,
    ).rotation.set(r() * 1.13 + (i % 3), r() * 0.89 + (i % 3), r() * 0.44)
  return pack(g)
}
