import * as T from 'three'
import {
  group,
  ring,
  mesh,
  can,
  rod,
  pipe,
  box,
  ell,
  pack,
  shade,
  star,
  glow,
  lit,
  metal,
  gold,
  ink,
  cream,
  tau,
  type Paint,
  type XYZ,
} from '../clay'
import { berry, flower, vinyl, planet, book, fish, ticket, camera } from '../finds'
import { rng } from '../flight'
import { garland, wildflowers } from '../light/musicbox'
import { seed, type Recipe } from './recipe'
export type Tick = (time: number) => void
const edge = metal('#ffbb57'),
  dark = '#2d2033',
  brass = metal('#d17532'),
  paper = '#fff1c7',
  ruby = '#b02b46',
  mint = '#36ae9f'
const bulb = lit('#ffd476', 2.76)
const all = [-1, 1]
export const palettes = [
  {
    top: '#3b194c',
    rim: '#ff995e',
    bottom: '#622148',
    spark: '#ffc860',
    leaf: '#459683',
    rose: '#fb6680',
    roof: '#813051',
    ice: '#ffc59d',
  },
  {
    top: '#120f39',
    rim: '#7255bd',
    bottom: '#241745',
    spark: '#ffdd85',
    leaf: '#4893b3',
    rose: '#f4a4be',
    roof: '#453378',
    ice: '#a1b8ff',
  },
  {
    top: '#00223f',
    rim: '#16a0ad',
    bottom: '#052644',
    spark: '#71ffdb',
    leaf: '#13b995',
    rose: '#ff854d',
    roof: '#1a405d',
    ice: '#b7ffe0',
  },
  {
    top: '#421b40',
    rim: '#f17e47',
    bottom: '#592847',
    spark: '#ffb75b',
    leaf: '#638e67',
    rose: '#fb5360',
    roof: '#8e3547',
    ice: '#ffdaa9',
  },
  {
    top: '#201039',
    rim: '#b32979',
    bottom: '#170e41',
    spark: '#6bffff',
    leaf: '#3fa7b2',
    rose: '#fe408c',
    roof: '#46358d',
    ice: '#6af9fe',
  },
  {
    top: '#183058',
    rim: '#92c6e4',
    bottom: '#3e5887',
    spark: '#ffcb7c',
    leaf: '#36658a',
    rose: '#fe917d',
    roof: '#245484',
    ice: '#e3f7ff',
  },
]
export type Palette = (typeof palettes)[number]
const disc = (
  p: T.Group,
  c: Paint,
  x: number,
  y: number,
  z: number,
  rad: number,
  width: number,
  n = 48,
) => {
  const a = ring(p, c, x, y, z, rad, width, n)
  a.rotation.x = Math.PI * 0.5
  return a
}
function cube(p: T.Group, c: Paint, x: number, y: number, z: number, r: number) {
  return box(p, c, x, y, z, r, r, r)
}
function pine(p: T.Group, x: number, y: number, z: number, s: number, b: Palette, snow = false) {
  const a = group(p, x, y, z)
  a.scale.setScalar(s)
  can(a, '#743736', 0, 0.35, 0, 0.075, 0.114, 0.72, 9)
  for (let i = 0; i < 3; i++) {
    const rad = 0.56 - i * 0.106
    can(a, i % 2 ? b.leaf : '#24615d', 0, 0.803 + 0.36 * i, 0, 0.01, rad, 0.914, 9)
    if (snow) can(a, '#fff5e3', 0, 0.949 + 0.36 * i, 0, 0.007, rad * 0.88, 0.81, 9)
  }
}
function leafy(p: T.Group, x: number, y: number, z: number, s: number, b: Palette) {
  const q = group(p, x, y, z)
  q.scale.setScalar(s)
  for (let k = 0; k < 7; k++) {
    const a = group(q)
    a.rotation.y = (k * tau) / 7
    ell(a, k % 2 ? b.leaf : '#2f8e50', 0, 0.19, 0.178, 0.098, 0.302, 0.096, 9).rotation.x = 0.79
  }
}
function tree(p: T.Group, b: Palette, random: () => number) {
  const a = group(p)
  pipe(
    a,
    '#552432',
    0.182,
    [
      [0, 0, 0],
      [0.136, 0.576, 0],
      [-0.16, 1.38, 0.03],
      [0.18, 2.293, 0],
    ],
    18,
  )
  const colors = [b.rose, '#fd8392', '#ffa5a1', '#ffb5af', '#e84665']
  for (let j = 0; j < 9; j++) {
    const ang = j * 2.39996,
      rad = 0.7 + random() * 0.79
    const x = rad * Math.sin(ang),
      z = rad * Math.cos(ang),
      y = 1.52 + random() * 1.24
    pipe(
      a,
      '#5c2f3a',
      0.076,
      [
        [0.04, 0.79, 0],
        [x * 0.35, 1.235, z * 0.38],
        [x * 0.8, y - 0.17, z * 0.83],
        [x, y, z],
      ],
      12,
      6,
    )
    for (let k = 0; k < 9; k++) {
      const u = x + random() * 0.88 - 0.44,
        v = y + random() * 0.48,
        w = z + random() * 0.84 - 0.42
      ell(a, colors[(k + j) % colors.length], u, v, w, 0.39, 0.31, 0.421, 9)
      if (k % 3 === 0) {
        const petal = flower(a, 5)
        petal.scale.setScalar(0.223)
        petal.position.set(u, v + 0.131, w + 0.327)
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.491,
      y = 1.26 + random() * 0.63,
      z = 0.427 + random() * 0.57
    rod(a, brass, 0.013, [x, y + 0.58, z], [x, y, z])
    ell(a, lit(i % 2 ? '#ff7036' : '#ffcf72', 2.15), x, y, z, 0.119, 0.181, 0.111, 10)
    for (const k of all) can(a, brass, x, y + k * 0.177, z, 0.082, 0.082, 0.032, 10)
  }
  return a
}

function leafBlock(p: T.Group, s: number) {
  // Curved leaves are a ruled surface lifted at the spine. Each sheet has a real edge.
  const pages = group(p)
  box(pages, '#7e2038', s * 1.614, -0.497, 0, 3.42, 0.21, 4.58, 0.074)
  box(pages, edge, s * 1.614, -0.449, 0, 3.467, 0.025, 4.592)
  box(pages, '#d69669', s * 1.63, -0.214, 0, 3.139, 0.395, 4.355, 0.04)
  for (let j = 0; j < 6; j++) {
    const pts: number[] = [],
      indices: number[] = []
    for (let i = 0; i <= 22; i++) {
      const t = i / 22,
        x = s * (0.026 + 3.23 * t),
        y = -0.29 + j * 0.074 + (0.115 + 0.018 * j) * Math.sin(Math.PI * t) + 0.041 * t
      pts.push(x, y, -2.212, x, y, 2.212, x, y - 0.066, 2.212, x, y - 0.066, -2.212)
      if (i === 22) continue
      for (let k = 0; k < 4; k++) {
        const a = i * 4 + k,
          b = i * 4 + ((k + 1) % 4)
        if (s > 0) indices.push(a, b, a + 4, b, b + 4, a + 4)
        else indices.push(a, a + 4, b, b, a + 4, b + 4)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    mesh(pages, geo, j === 5 ? paper : j % 2 ? '#eec490' : '#feebc4', 0, 0, 0)
    // Edges of the leaves remain visible from the side.
    box(pages, j % 2 ? '#eac299' : paper, s * 3.246, -0.284 + 0.074 * j, 0, 0.022, 0.071, 4.41)
  }
  for (let i = 0; i < 14; i++) {
    const z = -1.957 + 0.295 * i
    const pts: XYZ[] = []
    for (let j = 0; j < 10; j++) {
      const u = 0.102 + j * (i % 3 === 2 ? 0.064 : 0.086)
      pts.push([s * (0.026 + 3.23 * u), 0.084 + 0.205 * Math.sin(Math.PI * u) + 0.041 * u, z])
    }
    pipe(pages, i % 4 ? '#d19c74' : ruby, 0.009, pts, 11, 4)
  }
  star(pages, edge, 2.88 * s, 0.234, 1.962, 0.131).rotation.x = -1.571
  return pages
}

function foundation(p: T.Group, motif: number, b: Palette, r: () => number) {
  const g = group(p)
  if (motif === 0) {
    for (const s of all) leafBlock(g, s)
    can(g, '#922742', 0, -0.43, 0, 0.26, 0.26, 4.49, 24).rotation.x = 1.571
    for (let i = 0; i < 4; i++)
      box(g, i % 2 ? ruby : b.leaf, (i - 2) * 0.44, -0.017, 2.14, 0.243, 0.043, 0.96).rotation.x = 0.32
  } else if (motif === 1) {
    can(g, '#211930', 0, -0.129, 0, 3.24, 3.23, 0.48, 68)
    disc(g, edge, 0, -0.235, 0, 3.225, 0.039, 66)
    for (let i = 0; i < 21; i++)
      disc(g, i % 4 ? '#574260' : b.rose, 0, 0.114, 0, 1.06 + i * 0.102, 0.013, 52)
    can(g, b.rose, 0, 0.089, 0, 1.033, 1.033, 0.103, 58)
    for (let i = 0; i < 54; i++) {
      const a = (i * tau) / 54
      box(
        g,
        i % 3 ? edge : cream,
        3.18 * Math.sin(a),
        0.111,
        3.18 * Math.cos(a),
        0.031,
        0.014,
        0.091,
      ).rotation.y = a
    }
    const arm = group(g, 2.34, 0.262, -0.25)
    can(arm, brass, 0, 0, 0, 0.233, 0.267, 0.281)
    pipe(arm, edge, 0.046, [
      [0, 0.074, 0],
      [0, 0.28, 0.363],
      [-0.221, 0.155, 0.92],
      [-0.828, 0.068, 1.76],
    ])
    box(arm, ink, -0.821, 0.037, 1.741, 0.324, 0.173, 0.467, 0.047).rotation.y = -0.59
  } else if (motif === 3) {
    ell(g, '#9389bb', 0, -0.842, 0, 2.916, 1.362, 2.315, 35)
    for (let i = 0; i < 29; i++) {
      const a = i * 2.4,
        x = Math.cos(a) * 2.36,
        z = Math.sin(a) * 1.873
      const rock = group(g, x, -0.162, z)
      rock.rotation.set(0.6 * Math.sin(a), 0, -0.566 * Math.cos(a))
      rock.scale.setScalar(0.32 + r() * 0.83)
      disc(rock, '#afa3ca', 0, 0, 0, 0.261, 0.055, 18)
      can(rock, '#62598a', 0, -0.01, 0, 0.229, 0.219, 0.052, 14)
    }
    const arm = disc(g, lit(b.spark, 2), 0, -0.79, 0, 3.548, 0.018, 84)
    arm.rotation.y = -0.186
    arm.rotation.z = -0.1
  } else if (motif === 4) {
    box(g, '#833e42', 0, -0.293, 0, 6.314, 0.48, 3.41, 0.117)
    for (let i = 0; i < 23; i++)
      box(g, i % 3 ? b.roof : '#884653', -2.91 + i * 0.263, 0.019, 0, 0.241, 0.26, 3.463)
    for (const s of all) {
      for (let i = 0; i < 2; i++) box(g, edge, 0, 0.157, s * (1.19 + i * 0.33), 6.451, 0.073, 0.068)
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * 2.09
        const a = group(g, x, -1.52, s * 1.152)
        ring(a, b.roof, 0, 0, 0, 1.071, 0.167, 35)
        for (const t of all) box(a, b.roof, 1.031 * t, 0.231, 0, 0.301, 1.691, 0.302)
      }
    }
  } else if (motif === 6 || motif === 7) {
    box(g, b.roof, 0, -0.218, 0, 5.915, 0.68, 4.123, 0.207)
    box(g, motif === 7 ? '#312842' : '#422030', 0, 0.086, 0, 5.663, 0.137, 3.936, 0.062)
    if (motif === 6) {
      for (const side of all) {
        for (let i = 0; i < 21; i++)
          box(g, cream, -2.53 + i * 0.25, 0.168, side * 1.721, 0.133, 0.018, 0.174)
      }
      for (let i = 0; i < 5; i++) box(g, lit(b.ice, 0.81), -2.2 + i * 1.1, 0.165, 0, 1.036, 0.013, 2.959)
    } else {
      for (let i = 0; i < 5; i++)
        for (const s of all)
          box(
            g,
            lit(s === 1 ? b.spark : b.rose, 1.31),
            i * 0.865 - 1.86,
            0.166,
            s * 1.34,
            0.664,
            0.025,
            0.065,
          )
      for (let i = 0; i < 3; i++)
        can(g, [b.rose, b.leaf, gold][i], 2.31 - i * 0.379, 0.217, 1.093, 0.147, 0.141, 0.174, 14)
      rod(g, paper, 0.061, [-2.292, 0.132, 1.14], [-2.292, 0.716, 1.14])
      ell(g, '#e2263a', -2.292, 0.721, 1.14, 0.197)
    }
  } else {
    const green = motif === 2,
      snow = motif === 5
    const top = green ? b.leaf : snow ? b.ice : '#138d96'
    can(g, top, 0, -0.137, 0, 2.933, 2.423, 0.64, 28)
    can(g, snow ? '#49426b' : b.roof, 0, -0.89, 0, 2.551, 1.551, 1.136, 17)
    for (let i = 0; i < 34; i++) {
      const a = (i * tau) / 34,
        x = 2.53 * Math.sin(a),
        z = 2.53 * Math.cos(a)
      const block = group(g, x, -0.533 - r() * 0.42, z)
      block.scale.setScalar(0.451 + r() * 0.71)
      can(block, i % 2 ? b.roof : '#593c5d', 0, 0, 0, 0.481, 0.132, 1.32, 6)
      ell(g, top, x, 0.024, z, 0.515, 0.169, 0.481, 8)
      if (green && i % 3 === 1) {
        const a = berry(g, false)
        a.position.set(x, 0.361, z)
        a.scale.setScalar(0.465)
        a.rotation.z = r()
      }
      if (snow && z < 0.48) pine(g, x, 0.153, z, 0.578 + r() * 0.8, b, true)
      if (motif === 8) {
        const coral = group(g, x, 0.02, z)
        coral.rotation.y = i * 5
        coral.scale.setScalar(0.6 + r() * 0.69)
        rod(coral, '#f46950', 0.068, [0, 0, 0], [0, 0.74, 0])
        for (const s of all)
          pipe(
            coral,
            '#f07662',
            0.049,
            [
              [0, 0.262, 0],
              [s * 0.161, 0.422, 0],
              [s * 0.21, 0.61, 0],
            ],
            8,
            6,
          )
      }
    }
    if (motif === 8) {
      for (let i = 0; i < 4; i++) disc(g, lit('#88ffee', 1.52), 0, 0.197, 0, 1.547 + i * 0.317, 0.012)
    }
  }
  return pack(g)
}

function gramophone(p: T.Group, ticks: Tick[]) {
  const a = group(p)
  box(a, '#633046', 0, 0.27, 0, 2.355, 0.496, 1.807, 0.115)
  for (const y of [0.08, 0.458]) box(a, brass, 0, y, 0, 2.391, 0.077, 1.872, 0.037)
  for (let i = -2; i <= 2; i++) box(a, '#33182d', i * 0.278, 0.273, 0.917, 0.134, 0.19, 0.061, 0.029)
  for (const s of all) ell(a, edge, s * 0.942, 0.265, 0.94, 0.093)
  const platter = group(p, 0, 0.55, 0)
  const discArt = vinyl(platter)
  discArt.rotation.x = -1.571
  discArt.scale.setScalar(1.188)
  ell(platter, paper, 0.298, 0.092, 0.25, 0.07, 0.035, 0.06)
  pack(platter)
  ticks.push((t) => {
    platter.rotation.y = -t * 1.51
  })
  can(a, edge, 0.91, 0.717, 0, 0.113, 0.134, 0.38)
  pipe(a, edge, 0.042, [
    [0.91, 0.88, 0],
    [0.92, 0.935, 0.316],
    [0.41, 0.674, 0.316],
  ])
  pipe(a, brass, 0.125, [
    [0.96, 0.427, -0.686],
    [1.32, 1.051, -0.776],
    [1.094, 1.68, -0.694],
    [0.428, 1.87, -0.518],
  ])
  const horn = group(a, 0.399, 1.898, -0.533)
  horn.rotation.order = 'YXZ'
  horn.rotation.set(0.433, 0.194, 0.967)
  const prof = [
    [0.11, 0],
    [0.147, 0.31],
    [0.229, 0.576],
    [0.351, 0.779],
    [0.576, 0.955],
    [0.788, 1.045],
    [1.042, 1.148],
    [1.132, 1.163],
  ]
  const rows = [
    ...prof,
    ...prof
      .slice()
      .reverse()
      .map(([r, y]) => [r - 0.045, y + 0.029]),
  ]
  const bell = new T.LatheGeometry(
    rows.map(([x, y]) => new T.Vector2(x, y)),
    60,
  )
  const pos = bell.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getZ(i), pos.getX(i)),
      k = 1 + 0.058 * Math.cos(a * 12) * pos.getY(i)
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i), pos.getZ(i) * k)
  }
  bell.computeVertexNormals()
  mesh(horn, bell, metal('#f19131'))
  const rim: XYZ[] = []
  for (let i = 0; i <= 120; i++) {
    const a = (i * tau) / 120,
      r = 1.099 * (1 + 0.065 * Math.cos(12 * a))
    rim.push([Math.cos(a) * r, 1.182, Math.sin(a) * r])
  }
  pipe(horn, lit('#ffd675', 1.12), 0.031, rim, 128)
  for (let j = 0; j < 12; j++) {
    const a = (tau * j) / 12
    pipe(
      horn,
      edge,
      0.019,
      prof.map(([r, y]) => [Math.cos(a) * r * 1.052, y, Math.sin(a) * r * 1.052]),
      12,
      4,
    )
  }
  can(horn, '#532336', 0, 0.715, 0, 0.283, 0.125, 0.146)
  disc(horn, edge, 0, 0.76, 0, 0.235, 0.016)
}
function station(p: T.Group, b: Palette, ticks: Tick[]) {
  const track = group(p)
  for (const side of all) {
    const rail = disc(track, brass, 0, 0.066, 0, 2.18 + side * 0.177, 0.036, 64)
    rail.scale.y *= 0.7
  }
  for (let i = 0; i < 42; i++) {
    const a = (i * tau) / 42
    box(track, b.roof, 2.188 * Math.sin(a), 0.038, 1.521 * Math.cos(a), 0.12, 0.054, 0.581).rotation.y = a
  }
  const arch = group(track, 0.22, 0, -0.67)
  box(arch, b.roof, 0, 0.607, 0, 2.22, 1.196, 0.923, 0.088)
  for (let i = 0; i < 4; i++) box(arch, bulb, -0.8 + 0.533 * i, 0.59, 0.481, 0.291, 0.541, 0.04)
  for (const s of all) box(arch, b.rose, 0.629 * s, 1.351, 0, 1.432, 0.166, 1.09).rotation.z = -0.41 * s
  const face = group(arch, -0.286, 1.974, 0.596)
  can(face, b.roof, 0, 0, 0, 0.507, 0.507, 0.188).rotation.x = 1.57
  can(face, bulb, 0, 0, 0.107, 0.428, 0.428, 0.052).rotation.x = 1.57
  ring(face, edge, 0, 0, 0.154, 0.439, 0.059)
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    box(face, dark, 0.337 * Math.cos(a), 0.337 * Math.sin(a), 0.14, 0.044, 0.021, 0.016).rotation.z = a
  }
  rod(face, dark, 0.022, [0, 0, 0.167], [-0.157, 0.151, 0.167])
  rod(face, dark, 0.016, [0, 0, 0.16], [0.22, 0.161, 0.16])
  for (let i = 0; i < 3; i++) {
    const train = group(p)
    box(train, i === 0 ? ruby : b.roof, 0, 0.334, 0, 0.546, 0.577, 0.987, 0.092)
    box(train, cream, 0, 0.646, 0, 0.569, 0.113, 1.014, 0.05)
    for (const s of all) {
      for (let k = 0; k < 3; k++) box(train, bulb, s * 0.276, 0.44, k * 0.307 - 0.307, 0.022, 0.203, 0.211)
      box(train, bulb, s * 0.125, 0.419, 0.497, 0.188, 0.204, 0.027)
      ell(train, lit('#feea9f', 3), s * 0.153, 0.21, 0.505, 0.046)
      for (const d of all)
        can(train, ink, s * 0.243, 0.089, 0.311 * d, 0.101, 0.101, 0.072, 10).rotation.z = 1.57
    }
    pack(train)
    ticks.push((t) => {
      const a = t * 0.562 + 0.24 - i * 0.557
      train.position.set(2.18 * Math.sin(a), 0.079, 1.526 * Math.cos(a))
      train.rotation.y = Math.atan2(2.18 * Math.cos(a), -1.526 * Math.sin(a))
    })
  }
}
function landmark(p: T.Group, k: number, b: Palette, r: () => number, ticks: Tick[]) {
  const pivot = group(p)
  const build = group(pivot)
  switch (k) {
    case 0:
      for (let i = 0; i < 3; i++) {
        const tower = group(build, 1.12 * (i - 1), 0, -Math.abs(i - 1) * 0.212)
        const n = i === 1 ? 4 : 3
        tower.rotation.y = (1 - i) * 0.15
        box(tower, '#542c42', 0, 0.311 * n, 0, 1.145, n * 0.634, 0.436)
        for (let j = 0; j < n; j++) {
          for (let l = 0; l < 6; l++) {
            const h = 0.317 + 0.191 * r()
            box(
              tower,
              [ruby, mint, gold, b.rose, b.roof, paper][Math.floor(r() * 6)],
              -0.44 + l * 0.176,
              j * 0.615 + h / 2 + 0.07,
              0.246,
              0.15,
              h,
              0.354,
            )
            box(tower, brass, -0.44 + l * 0.176, j * 0.615 + 0.168, 0.43, 0.14, 0.022, 0.011)
          }
          box(tower, edge, 0, 0.615 * j + 0.037, 0.072, 1.115, 0.048, 0.794)
        }
        can(tower, b.roof, 0, n * 0.625 + 0.412, 0, 0.018, 0.886, 0.858, 4).rotation.y = 0.785
        ell(tower, edge, 0, n * 0.625 + 0.896, 0, 0.078)
      }
      break
    case 1:
      gramophone(build, ticks)
      break
    case 2:
      tree(build, b, r)
      break
    case 3: {
      can(build, b.roof, 0, 0.668, 0, 1.011, 1.217, 1.302, 28)
      for (let k = 0; k < 13; k++) {
        const a = (k * tau) / 13
        const pane = group(build, Math.sin(a) * 1.16, 0.63, Math.cos(a) * 1.16)
        pane.rotation.y = a
        box(pane, bulb, 0, 0.04, 0, 0.212, 0.497, 0.08, 0.035)
        box(pane, edge, 0, 0.05, 0.042, 0.033, 0.487, 0.011)
      }
      for (const y of [0.091, 1.303]) disc(build, edge, 0, y, 0, y > 1 ? 1.14 : 1.234, 0.074)
      ell(build, b.leaf, 0, 1.324, 0, 1.122, 1.092, 1.122, 28)
      for (let i = 0; i < 10; i++) {
        const a = (i * tau) / 10
        const pts: XYZ[] = []
        for (let j = 0; j <= 12; j++) {
          const r = Math.cos((j * Math.PI) / 24) * 1.124
          pts.push([Math.cos(a) * r, 1.328 + Math.sin((j * Math.PI) / 24) * 1.089, Math.sin(a) * r])
        }
        pipe(build, edge, 0.019, pts, 16, 5)
      }
      const lens = group(pivot, 0, 1.777, 0)
      can(lens, brass, 0, 0.937, 0, 0.261, 0.181, 2.068)
      for (const y of [0.511, 1.056, 1.745, 1.983]) can(lens, edge, 0, y, 0, 0.291, 0.293, 0.105)
      can(lens, lit(b.spark, 1.48), 0, 2.044, 0, 0.244, 0.244, 0.024)
      lens.rotation.order = 'YXZ'
      lens.rotation.x = 0.991
      pack(lens)
      ticks.push((t) => {
        lens.rotation.y = -1.036 + 0.43 * Math.sin(0.51 * t)
      })
      const sat = planet(pivot, b.rose)
      sat.scale.setScalar(0.693)
      pack(sat)
      ticks.push((t) => {
        sat.position.set(
          1.549 * Math.cos(t * 0.48),
          2.789 + 0.225 * Math.sin(t),
          1.344 * Math.sin(t * 0.48),
        )
        sat.rotation.z = 0.18 * Math.sin(t)
      })
      break
    }
    case 4:
      station(build, b, ticks)
      break
    case 5:
      for (let i = -1; i <= 1; i++) {
        const peak = group(build, 1.241 * i, 0, -0.559)
        peak.scale.setScalar(i === 0 ? 1 : 0.7)
        can(peak, b.leaf, 0, 1.61, 0, 0.021, 1.255, 3.231, 7)
        can(peak, paper, 0, 2.57, 0, 0.023, 0.562, 1.423, 7)
      }
      for (let i = 0; i < 4; i++) pine(build, (i - 1.68) * 0.86, 0.02, 0.485, 0.489, b, true)
      box(build, '#854232', -0.21, 0.39, 0.621, 1.091, 0.807, 0.955)
      for (const s of all) {
        box(build, b.roof, -0.21 + s * 0.35, 0.96, 0.621, 0.966, 0.162, 1.175).rotation.z = -s * 0.6
        box(build, bulb, -0.21 + s * 0.273, 0.464, 1.126, 0.235, 0.326, 0.018)
      }
      box(build, paper, -0.588, 1.284, 0.513, 0.201, 0.568, 0.254)
      break
    case 6: {
      box(build, b.roof, 0, 0.912, 0, 2.014, 1.194, 0.865, 0.118)
      for (const y of [0.316, 1.512]) box(build, edge, 0, y, 0, 2.018, 0.074, 0.907)
      for (const s of all) {
        const reel = group(pivot, 0.784 * s, 1.939, 0.014)
        can(reel, brass, 0, 0, 0, 0.697, 0.697, 0.203, 32).rotation.x = 1.57
        ring(reel, edge, 0, 0, 0.093, 0.693, 0.042)
        for (let i = 0; i < 6; i++) {
          const a = (i * tau) / 6
          can(
            reel,
            dark,
            0.416 * Math.cos(a),
            0.416 * Math.sin(a),
            0.118,
            0.144,
            0.144,
            0.053,
            12,
          ).rotation.x = 1.57
        }
        ell(reel, cream, 0, 0, 0.146, 0.113)
        pack(reel)
        ticks.push((t) => {
          reel.rotation.z = -t * 0.697
        })
        can(build, brass, 0.712 * s, 0.172, 0.036, 0.127, 0.162, 0.431, 12)
      }
      box(build, b.rose, 0, 0.888, 0.436, 1.616, 0.545, 0.098, 0.045)
      star(build, paper, 0, 0.881, 0.484, 0.236)
      can(build, edge, -1.312, 0.879, 0, 0.433, 0.223, 0.721).rotation.z = 1.57
      ell(build, lit('#fff5ac', 3), -1.691, 0.879, 0, 0.071, 0.366, 0.366)
      glow(build, '#ffc150', -1.74, 0.879, 0.1, 3.06, 0.5)
      break
    }
    case 7: {
      box(build, b.roof, 0, 1.238, 0, 1.865, 2.46, 1.117, 0.114)
      box(build, b.rose, 0, 2.452, 0.114, 1.986, 0.463, 1.289, 0.079)
      for (let i = 0; i < 3; i++) star(build, bulb, (i - 1) * 0.483, 2.456, 0.759, 0.146, 5)
      box(build, '#131633', 0, 1.613, 0.552, 1.541, 1.069, 0.194, 0.084)
      const pixels = ['010010', '111111', '101101', '011110', '100001']
      pixels.forEach((row, j) =>
        [...row].forEach((on, i) => {
          if (on === '1') cube(build, lit(b.spark, 2.1), (i - 2.5) * 0.119, 1.86 - j * 0.119, 0.684, 0.114)
        }),
      )
      box(build, b.rose, 0, 0.905, 0.684, 1.906, 0.164, 0.612, 0.071)
      for (const s of all) {
        can(build, cream, s * 0.53, 1.038, 0.724, 0.061, 0.061, 0.32)
        ell(build, b.leaf, s * 0.53, 1.245, 0.724, 0.127)
      }
      box(build, ink, 0, 0.473, 0.57, 0.412, 0.274, 0.042)
      box(build, edge, 0, 0.495, 0.6, 0.222, 0.039, 0.012)
      break
    }
    case 8: {
      can(build, paper, 0, 1.308, 0, 0.44, 0.703, 2.646, 22)
      for (let i = 0; i < 3; i++) {
        const r = 0.69 - 0.078 * i
        can(build, ruby, 0, 0.401 + i * 0.767, 0, r - 0.026, r + 0.027, 0.36, 22)
      }
      can(build, dark, 0, 2.642, 0, 0.734, 0.666, 0.181, 24)
      can(build, bulb, 0, 3.041, 0, 0.394, 0.426, 0.676, 12)
      for (let i = 0; i < 8; i++)
        rod(
          build,
          ink,
          0.021,
          [0.41 * Math.sin((i * tau) / 8), 2.715, 0.41 * Math.cos((i * tau) / 8)],
          [0.41 * Math.sin((i * tau) / 8), 3.39, 0.41 * Math.cos((i * tau) / 8)],
        )
      can(build, b.roof, 0, 3.583, 0, 0.037, 0.734, 0.587, 12)
      ell(build, edge, 0, 3.904, 0, 0.076)
      for (let i = 0; i < 3; i++)
        box(build, dark, 0, 0.596 + 0.722 * i, 0.652 - 0.069 * i, 0.184, 0.32, 0.047, 0.022)
      glow(pivot, '#ffb44c', 0, 3.063, 0.267, 2.88, 0.64)
      pivot.scale.setScalar(0.842)
    }
  }
  pack(build)
  return pivot
}

export function token(p: T.Group, k: number, b: Palette) {
  let item: T.Group
  if (k === 0) item = book(p, b.roof)
  else if (k === 1) item = vinyl(p)
  else if (k === 2) item = flower(p, 7)
  else if (k === 3) item = planet(p, b.rose)
  else if (k === 4) item = ticket(p)
  else if (k === 5) {
    item = group(p)
    ell(item, lit('#ffad52', 2.06), 0, 0, 0, 0.361, 0.52, 0.358, 16)
    for (const y of [-0.422, 0.412]) can(item, brass, 0, y, 0, 0.227, 0.233, 0.103)
    rod(item, ruby, 0.043, [0, -0.44, 0], [0, -0.791, 0])
  } else if (k === 6) {
    item = group(p)
    box(item, cream, 0, 0, 0, 1.054, 1.25, 0.036, 0.027)
    box(item, b.roof, 0, 0.094, 0.027, 0.88, 0.892, 0.024)
    ell(item, bulb, 0.14, 0.213, 0.038, 0.196, 0.196, 0.024, 12)
    for (const s of all)
      box(item, b.leaf, s * 0.171, -0.173, 0.05, 0.424, 0.252, 0.023).rotation.z = s * 0.303
  } else if (k === 7) {
    item = group(p)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++)
        if (Math.abs(i - 2) + Math.abs(j - 2) < 3)
          cube(item, lit(i === 2 ? b.spark : b.rose, 1.42), (i - 2) * 0.192, (j - 2) * 0.192, 0, 0.177)
  } else item = fish(p)
  return pack(item)
}

export function island(p: T.Object3D, w: Recipe, includeFlock = true) {
  const a = group(p)
  const b = palettes[w.skin],
    r = rng(seed(w))
  const ticks: Tick[] = [],
    [ground, main, air] = w.motifs
  foundation(a, ground, b, r)
  const deck = ground === 0 ? 0.272 : ground === 3 ? 0.507 : 0.189
  const item = landmark(a, main, b, r, ticks)
  const rail = main === 4
  item.position.set(rail ? -0.13 : -0.465, deck, rail ? -0.272 : -0.426)
  if (rail) item.scale.setScalar(0.897)
  item.rotation.y = rail ? 0.211 : (r() - 0.5) * 0.474
  shade(a, item.position.x, deck + 0.013, item.position.z, rail ? 3.23 : 3.86, 2.724, 0.69)
  const props = group(a)
  const open = ground === 0 || ground === 6 || ground === 7
  for (let k = 0; k < 24; k++) {
    const t = (k / 24) * tau
    if (Math.abs(t) < 0.87 || t > 5.74) continue
    const x = Math.sin(t) * (open ? 2.52 : 2.32),
      z = Math.cos(t) * (open ? 1.632 : 2.166)
    const size = 0.577 + r() * 0.73
    if (!rail && k % 5 === 2 && ground !== 5) pine(props, x, deck - 0.093, z, 0.54 * size, b, w.skin === 5)
    else if (k % 3 === 0 || ground === 2) leafy(props, x, deck - 0.103, z, size, b)
    else {
      const g = group(props, x, deck + 0.003, z)
      const h = 0.182 + 0.68 * r()
      can(g, brass, 0, h * 0.5, 0, 0.023, 0.031, h, 7)
      star(g, bulb, 0, h, 0, 0.13 * size)
    }
  }
  const beads: XYZ[] = []
  for (let k = 0; k <= 24; k++) {
    const u = (k / 24) * Math.PI + 0.12
    const x = (open ? 3.064 : 2.561) * Math.cos(u),
      z = -1.951 * Math.sin(u)
    const y = 1.874 + Math.sin(u * 3 + 0.37) * 0.46 + Math.sin(u) * 0.582
    beads.push([x, y, z])
    if (k % 6 === 0) rod(props, b.roof, 0.033, [x, 0, z], [x, y + 0.18, z])
    ell(props, lit([b.rose, b.spark, '#fff1b0'][k % 3], 3.15), x, y - 0.076, z, 0.057, 0.101, 0.057, 8)
  }
  pipe(props, b.roof, 0.017, beads, 51, 4)
  const thread: XYZ[] = [
    [0.94, deck + 0.27, 1.37],
    [0.073, deck + 0.061, 1.219],
    [-0.78, deck + 0.041, 1.59],
    [-1.291, deck + 0.013, 1.998],
    [-1.486, -0.463, 2.45],
    [-0.35, -1.39, 2.61],
    [1.348, -1.116, 2.146],
    [2.68, -0.654, 1.427],
    [3.51, 0.32, 0.285],
    [3.51, 1.524, -1.164],
    [2.628, 2.702, -2.111],
  ]
  pipe(props, lit('#fe2744', 1.56), 0.024, thread, 71)
  star(props, lit('#ffe6a0', 3.1), 2.628, 2.702, -2.111, 0.194)
  if (main !== 4 && ground !== 4) {
    for (let i = 0; i < 3; i++) {
      const base = group(props, -1.589 - i * 0.211, deck + 0.103 + i * 0.206, 0.962 - i * 0.12)
      base.rotation.set(-1.57, i * 0.28 - 0.19, -1.57, 'YXZ')
      base.scale.setScalar(0.592)
      book(base, [b.rose, b.leaf, b.roof][i], false)
    }
  } else {
    const mini = camera(props)
    mini.scale.setScalar(0.573)
    mini.position.set(-1.11, deck + 0.201, 0.325)
  }
  for (let i = 0; i < 5; i++) {
    const a = -0.43 - i * 0.47
    const pt: XYZ[] = [
      [2.392 * Math.sin(a), 0, 1.98 * Math.cos(a)],
      [2.686 * Math.sin(a), -0.821, 2.227 * Math.cos(a)],
      [2.731 * Math.sin(a), -1.116 - (i % 3) * 0.311, 2.261 * Math.cos(a)],
    ]
    pipe(props, brass, 0.014, pt, 9, 4)
    star(props, bulb, ...pt[2], 0.101 + r() * 0.117)
  }
  pack(props)
  const flock: T.Object3D[] = []
  const pulse = includeFlock ? garland(a, beads, w, b.spark) : undefined
  if (includeFlock) {
    ticks.push(wildflowers(a, w, deck, b.rose, b.leaf))
    const phase = r() * tau
    const source = token(a, air, b)
    const count = air === 8 ? 8 : 7
    for (let i = 0; i < count; i++) {
      const f = i === 0 ? source : source.clone()
      if (i) a.add(f)
      flock.push(f)
      const corner = i % 2 ? 1 : -1
      const size = (air === 8 ? 1 : 0.84) * (i % 3 === 0 ? 0.796 : 0.479)
      f.scale.setScalar(size)
      const x = 3.65 + 0.53 * r(),
        z = 2.21 + r() * 0.471
      ticks.push((t) => {
        const angle = phase + (i * tau) / count + t * (0.146 + 0.054 * w.pace)
        const sin = Math.sin(angle),
          cos = Math.cos(angle)
        f.position.set(
          sin * x,
          1.36 +
            Math.cos(angle * 2 - 0.6) * 1.67 +
            Math.sin(t * 1.29 + i) * 0.245 +
            0.76 * Math.max(0, cos) ** 6,
          cos * z,
        )
        if (air === 8) f.rotation.set(0.03, Math.atan2(sin * z, cos * x), 0.21 * Math.sin(t * 2.19 + i))
        else
          f.rotation.set(
            air === 2 ? -0.129 : 0.157 * corner,
            Math.sin(t + i) * 0.418,
            i * 0.96 + t * (air === 1 ? 0.6 : 0.151),
          )
      })
    }
  }
  return {
    root: a,
    pulse,
    deck,
    // Fewer passers-by when a person's own things stand around the island.
    crowd: (n: number) => flock.forEach((f, i) => (f.visible = i < n)),
    update: (t: number) => {
      for (const tick of ticks) tick(t)
    },
  }
}
