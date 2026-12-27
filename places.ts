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
  pack,
  pipe,
  ring,
  rod,
  star,
  tau,
  v,
  type XYZ,
} from './clay'
import { berry, book, fish, flower, planet, screen } from './finds'
import { dots, lamps, sky } from './glass'
import { rng } from './flight'
import { saturn, margin } from './light/orbit'
import { Garden, lanterns } from './light/growth'
import { signalFloor, sea, silk, boulevard } from './light/layers'

export const skies = [
  ['#180b3d', '#61255c', '#1e1039', '#3d133b', '#feadc8', '#00dfff', '#ffaef4'],
  ['#0b8fa0', '#063254', '#061932', '#083553', '#a2fbfa', '#27b1ff', '#8cfff6'],
  ['#792450', '#ff976c', '#671143', '#a43952', '#ffebb2', '#ff8699', '#ffbc61'],
  ['#0b1034', '#583a84', '#16102e', '#342554', '#ecd6fa', '#ff6f9b', '#86ceff'],
  ['#382763', '#ffb070', '#e47572', '#b06882', '#ffdc91', '#e47a97', '#ff9a38'],
]
export type Tick = (t: number, d: number) => void
const both = [-1, 1]

// Moving shoals and large gardens share a handful of vertex/normal buffers.
function scatter(
  p: T.Object3D,
  source: T.Group,
  count: number,
  place: (o: T.Object3D, i: number, t: number) => void,
  animated = false,
): Tick {
  source.removeFromParent()
  const pieces: T.InstancedMesh[] = []
  source.traverse((m) => {
    if (!(m instanceof T.Mesh)) return
    const a = new T.InstancedMesh(m.geometry, m.material, count)
    a.frustumCulled = !animated
    if (animated) a.instanceMatrix.setUsage(T.DynamicDrawUsage)
    p.add(a)
    pieces.push(a)
  })
  const o = new T.Object3D()
  function frame(t: number, d = 0) {
    let slot = 0
    for (let i = 0; i < count; i++) {
      o.position.set(0, 0, 0)
      o.rotation.set(0, 0, 0)
      o.scale.setScalar(1)
      place(o, i, t)
      const depth = -o.position.z - d
      if (animated) {
        if (depth < -13 || depth > 65) continue
        o.scale.multiplyScalar(Math.min(1, (65 - depth) / 16))
      }
      o.updateMatrix()
      for (const m of pieces) m.setMatrixAt(slot, o.matrix)
      slot++
    }
    for (const m of pieces) {
      m.count = slot
      m.instanceMatrix.needsUpdate = true
    }
  }
  frame(0)
  return animated ? frame : () => {}
}

function stacks(p: T.Group) {
  const r = rng(731),
    updates: Tick[] = []
  updates.push(signalFloor(p))
  const stick = lit('#f74692', 3.61),
    mint = lit('#63edfa', 2.8)
  for (let j = 0; j < 7; j++) {
    const base = group(p, 0, 0, -j * 21)
    for (let k = 0; k < 7; k++) {
      const i = j * 7 + k,
        step = -3 * k
      const frame = group(base, 0, 1.49, step - 5)
      frame.rotation.z = 0.63 * Math.sin(i * 0.32) + i * 0.038
      for (const s of both) {
        const tint = (i + s) % 3 === 0 ? mint : stick
        box(frame, '#55264f', s * 6.74, 0, 0, 0.26, 13.48, 0.33)
        box(frame, tint, s * 6.62, 0, 0.175, 0.135, 13.41, 0.155)
        box(frame, tint, 0, s * 6.61, 0.188, 13.26, 0.151, 0.115)
        box(frame, lit('#ffedbd', 1.52), s * 6.15, 6.09, 0, 0.63, 0.047, 0.067).rotation.z = s * 0.785
      }
    }
    for (let k = 0; k < 14; k++) {
      const z = -k * 1.5
      for (const s of both) {
        box(base, lit('#713776', 1), s * 3.74, -2.786, z, 7.48, 0.021, 0.023)
        box(base, k % 2 ? '#26122e' : '#432141', s * (3.08 + r() * 1.3), -2.84, z, 2.21, 0.05, 1.483)
        box(base, k % 2 ? stick : mint, s * 4.02, -2.75, z, 0.048, 0.055, 0.56)
      }
    }
    box(base, '#230f28', 0, -2.955, -9.73, 14.48, 0.205, 21.05)
    for (let i = -5; i <= 5; i++) box(base, '#9e4678', 1.23 * i, -2.8, -9.72, 0.024, 0.033, 21)
    for (let k = 0; k < 7; k++) {
      const side = k % 2 ? 1 : -1,
        off = side * (5.11 + r() * 0.75)
      const z = -k * 3
      const height = 0.75 + r() * 3.45
      box(base, '#221029', off, -2.91 + height * 0.5, z, 1.01, height, 1.35)
      for (let j = 0; j < 7; j++) {
        const y = -2.89 + r() * height
        box(
          base,
          ['#f6755f', '#315675', '#803255', '#e27595'][j % 4],
          off - side * 0.505,
          y,
          z,
          0.083,
          0.062,
          1.18,
        )
      }
    }
    pack(base)
    for (const side of both) glow(base, side < 0 ? '#f72988' : '#51d1ff', side * 5.88, 2.19, -4.31, 8, 0.37)
  }
  const sets = pack(screen(p))
  updates.push(
    scatter(
      p,
      sets,
      31,
      (o, i, t) => {
        const s = i % 2 ? 1 : -1
        o.position.set(
          s * (4.43 + (i % 4) * 0.55),
          0.29 + Math.sin(49 * i + 0.38 * t) * 2.18,
          -11.4 - i * 4.18,
        )
        o.scale.setScalar(0.86 + 0.4 * (i % 3))
        o.rotation.set(-0.2, -s * 0.44, 0.213 * Math.sin(i * 47 + t * 0.76))
      },
      true,
    ),
  )
  const loose = group(p)
  box(loose, '#f9d7b7', 0, 0, 0, 1.03, 1.35, 0.012)
  for (let j = 0; j < 11; j++)
    box(loose, '#8c5862', 0, 0.5 - 0.097 * j, 0.012, j % 3 === 0 ? 0.58 : 0.818, 0.014, 0.008)
  updates.push(
    scatter(
      p,
      pack(loose),
      79,
      (o, i, t) => {
        const s = i % 2 ? 1 : -1
        o.position.set(
          s * (4.9 + 0.9 * Math.sin(i * 23 + t)),
          -0.24 + 2.92 * Math.cos(i * 12.44 + t * 0.35),
          -1.7 * i,
        )
        o.rotation.set(t * 0.27 + i, i * 33 + t * 0.133, i + t * 0.326)
        o.scale.setScalar(0.66)
      },
      true,
    ),
  )
  return updates
}

function blue(p: T.Group) {
  const r = rng(115)
  const updates: Tick[] = []
  const school = pack(fish(p))
  updates.push(
    scatter(
      p,
      school,
      128,
      (o, i, t) => {
        const s = i % 2 ? 1 : -1
        const a = i * 897.68
        const big = i % 9 === 0
        // Keep the fast crossing shoal above the player's lane.
        const x = big
          ? s * (5.41 + 1.24 * Math.sin(0.57 * t + a))
          : s * (5.4 + 3.97 * Math.cos(t * 0.47 + a))
        o.position.set(
          x,
          big ? 0.69 + Math.sin(a + t * 0.5) * 1.6 : 3.86 + 1.43 * Math.sin(a + t * 0.76),
          -i * 1.07 - 9 + 0.91 * Math.sin(t + a),
        )
        o.rotation.set(
          0.18 * Math.cos(t + a),
          (s > 0 ? Math.PI : 0) + 0.32 * Math.sin(t * 3.5 + a),
          0.18 * Math.cos(t + a),
        )
        o.scale.setScalar(big ? 1.84 : 0.43 + 0.33 * Math.sin(a))
      },
      true,
    ),
  )
  const little = group(p)
  can(little, '#031929', 0, 0, 0, 0.82, 0.82, 0.077, 36).rotation.x = 1.57
  for (let k = 0; k < 5; k++) ring(little, lit('#3a9ab8'), 0, 0, 0.052, 0.72 - 0.076 * k, 0.009, 43)
  can(little, lit('#ffbd73'), 0, 0, 0, 0.29, 0.29, 0.106, 28).rotation.x = 1.57
  updates.push(
    scatter(
      p,
      pack(little),
      20,
      (o, i, t) => {
        o.position.set((i % 2 ? -1 : 1) * 7.61, Math.sin(i * 16) * 2.3 - 0.6, -7 * i - 8)
        o.scale.setScalar(2.14)
        o.rotation.set(-0.39 + 0.35 * Math.sin(t * 0.6 + i), 0.66 * Math.sin(i), 0)
      },
      true,
    ),
  )
  const coral = group(p)
  function branch(a: XYZ, ang: number, n: number) {
    const k = 0.26 + 0.09 * n
    const b: XYZ = [a[0] + k * Math.sin(ang), a[1] + k * Math.cos(ang), a[2] + (r() - 0.5) * 0.58]
    rod(coral, n > 2 ? '#df4a49' : '#ff8274', 0.029 * n + 0.02, a, b)
    if (n > 1) {
      branch(b, ang + 0.38 + r() * 0.32, n - 1)
      branch(b, ang - 0.33 - r() * 0.37, n - 1)
    } else ell(coral, lit('#ffa88b'), ...b, 0.074, 0.092, 0.074, 7)
  }
  branch([0, 0, 0], 0, 4)
  scatter(p, pack(coral), 85, (o, i) => {
    o.position.set((i % 2 ? 1 : -1) * (3.61 + 4 * r()), -3.34 + r() * 0.713, -i * 1.61)
    o.rotation.y = r() * 1.97
    o.scale.setScalar(0.57 + r() * 0.96)
  })
  const floor = group(p)
  const kelp = new Garden(856)
  for (let i = 0; i < 175; i++) {
    const x = (i % 2 ? 1 : -1) * (4.45 + r() * 9)
    const mound = ell(
      floor,
      ['#113652', '#144560', '#175976'][i % 3],
      x,
      -4.26,
      -r() * 145,
      1 + r() * 2,
      1.14 + r() * 2.62,
      2.56,
      9,
    )
    kelp.canopy(mound, 'kelp', 16)
    if (i % 2 === 0) kelp.grass(v(x, -4.1, mound.position.z), 14, 1.9, true)
  }
  for (let j = 0; j < 220; j++)
    kelp.grass(v((j % 2 ? 1 : -1) * (3.2 + r() * 2.4), -3.79, -j * 0.658), 11, 0.64 + r() * 1.41, true)
  updates.push(kelp.build(p, true), lanterns(p))
  for (let k = 0; k < 72; k++) {
    const s = k % 2 ? 1 : -1,
      x = s * (5 + r() * 6),
      z = -r() * 149
    pipe(
      floor,
      k % 2 ? '#17a8a1' : '#107c83',
      0.086,
      [
        [x, -3.92, z],
        [x + s * 0.43, -1, z],
        [x, 0.3, z],
        [x + s * 0.41, 1 + r() * 2.24, z],
      ],
      12,
      5,
    )
  }
  pack(floor)
  updates.push(sea(p))
  const bubbles = group(p)
  ring(bubbles, lit('#97feee', 1.3), 0, 0, 0, 0.257, 0.008, 21)
  ell(bubbles, lit('#dafff7', 2), -0.135, 0.141, 0.014, 0.041, 0.028, 0.021, 8)
  updates.push(
    scatter(
      p,
      pack(bubbles),
      140,
      (o, i, t) => {
        const a = i * 23.3
        o.position.set(
          Math.sin(a) * 7.4 + 0.25 * Math.cos(t + a),
          ((i * 2.79 + t * 0.66) % 11) - 4,
          -i - 0.5,
        )
        o.scale.setScalar(0.131 + 0.75 * (0.5 + 0.5 * Math.sin(a)))
      },
      true,
    ),
  )
  return updates
}

function garden(p: T.Group) {
  const updates: Tick[] = [],
    r = rng(9)
  updates.push(silk(p))
  const growers = new Garden(494)
  const arbors = group(p)
  for (let j = 0; j < 15; j++) {
    const z = -6.7 - j * 9.2
    for (let k = 0; k < 2; k++)
      ring(arbors, k ? '#e6795b' : lit('#ffe39d', 1.74), 0, 1.04, z, 6.44 + k * 0.3, 0.081, 44)
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24
      const vines = ell(
        arbors,
        i % 2 ? '#c4496b' : '#6f9a5c',
        Math.cos(a) * 6.73,
        1.04 + Math.sin(a) * 6.73,
        z - 0.451,
        0.72,
        0.62,
        0.66,
        8,
      )
      if (vines.position.y > -3.96) growers.canopy(vines, 'garden', 16)
    }
  }
  for (let j = 0; j < 106; j++) {
    const side = j % 2 ? 1 : -1,
      x = side * (3.99 + 6 * r())
    const mound = ell(
      arbors,
      ['#5f9a5a', '#3f7d63', '#86bf57'][j % 3],
      x,
      -3.65,
      -j * 1.41,
      1 + r() * 2.3,
      1.38 + 1.55 * r(),
      1.95,
      10,
    )
    growers.canopy(mound, 'bush', 74)
  }
  for (let j = 0; j < 214; j++) {
    const pt = v((j % 2 ? 1 : -1) * (3.95 + 0.32 * r()), -3.04, -j * 0.673)
    growers.grass(pt, 13, 0.7)
    growers.flower(
      pt.add(v(0, 0.47 + 0.66 * r(), 0)),
      0.19 + r() * 0.13,
      j % 3 === 0 ? '#ff7594' : '#ffe3ab',
    )
  }
  updates.push(growers.build(p))
  for (let i = 0; i < 91; i++) {
    const z = -i * 1.52
    box(arbors, i % 2 ? '#b94d56' : '#ffba9a', 0, -3.04, z, 9, 0.081, 1.51)
    for (const side of both)
      box(arbors, i % 2 ? '#ed7773' : '#ffd1b2', side * 2.91, -2.99, z, 1.43, 0.024, 1.44)
  }
  pack(arbors)
  scatter(p, pack(flower(p, 7)), 167, (o, i) => {
    const a = r() * tau,
      sz = 0.48 + r() * 1.09
    o.position.set(6.143 * Math.sin(a), 1.02 + 6.127 * Math.cos(a), -6.7 - 9.2 * (i % 15) + r() * 0.54)
    o.rotation.set(0.16, 0.28 * Math.cos(i), r() * tau)
    o.scale.setScalar(sz)
  })
  const berries = pack(berry(p))
  updates.push(
    scatter(
      p,
      berries,
      45,
      (o, i, t) => {
        const s = i % 2 ? 1 : -1,
          a = t * 0.55 + 23.44 * i
        o.position.set(
          s * (4.78 + 0.51 * Math.sin(a)),
          1.12 + 2.36 * Math.cos(i * 12.24) + 0.32 * Math.sin(a),
          -9.172 - i * 2.92,
        )
        o.rotation.set(-0.26, 0.32 * Math.sin(a), -0.54 * s + 0.17 * Math.sin(a))
        o.scale.setScalar(1.03 + 0.5 * Math.cos(i))
      },
      true,
    ),
  )
  const c = group(p)
  for (let i = 0; i < 7; i++)
    ell(c, '#ffdcca', Math.sin(i) * 1.71, 0.446 * Math.cos(i * 2), Math.cos(i) * 1.14, 1.21, 0.9, 1.44, 10)
  scatter(p, pack(c), 53, (o, i) => {
    o.position.set((r() - 0.5) * 39, i % 3 === 1 ? 10 + r() * 3.47 : -8 + r() * 2.36, -r() * 166)
    o.scale.setScalar(1.5 + r())
  })
  const petal = group(p)
  ell(petal, lit('#ffcfa8', 1.38), 0, 0, 0, 0.086, 0.184, 0.034, 7)
  updates.push(
    scatter(
      p,
      pack(petal),
      236,
      (o, i, t) => {
        o.position.set(
          7 * Math.sin(i * 3.039) + Math.sin(t + 0.044 * i),
          7 - ((i * 313.17 + t * 1.33) % 11),
          -i * 0.62,
        )
        o.rotation.set(t * 0.74 + i, t * 1.43 + i, i * 22.7 + t)
      },
      true,
    ),
  )
  return updates
}

function diary(p: T.Group) {
  const r = rng(729)
  const pages = group(p)
  const updates: Tick[] = []
  for (let j = 0; j < 76; j++) {
    const d = -j * 1.93
    const fold = group(pages, 0, -3.04 + 0.31 * Math.cos(j * 0.73), d)
    fold.rotation.z = Math.sin(0.38 * j) * 0.17
    for (const s of both) {
      const leaf = group(fold, s * 2.25, 0, 0)
      leaf.rotation.z = s * 0.116
      margin(leaf, j, s)
      box(leaf, j % 2 ? '#e1b6af' : '#efd6c1', 0, 0, 0, 4.505, 0.092, 1.911)
      for (let k = 0; k < 5; k++) box(leaf, '#7f79b6', 0, 0.052, -0.88 + 0.358 * k, 4.37, 0.016, 0.018)
      box(leaf, '#cb4866', s * 1.638, 0.058, 0, 0.026, 0.013, 1.89)
    }
    for (let k = 0; k < 2; k++) ring(fold, '#694358', 0, 0.16, k - 0.5, 0.277, 0.044, 12)
  }
  for (let i = 0; i < 9; i++) {
    const x = i % 2 === 0 ? 7.4 : -7.58,
      d = -10.3 - i * 15.7
    const orrery = group(pages, x, 2.49, d)
    orrery.rotation.set(0.23, 0.48 * (i % 2 ? 1 : -1), 0.35)
    for (let k = 0; k < 4; k++) {
      ring(orrery, lit(k % 2 ? '#ef7e54' : '#fdda85', 1.94), 0, 0, 0, 3.52 + 0.47 * k, 0.027, 72)
    }
    for (let k = 0; k < 48; k++) {
      const angle = (k * tau) / 48
      box(
        orrery,
        lit('#ffcc86', 1.5),
        4.21 * Math.sin(angle),
        4.21 * Math.cos(angle),
        0,
        0.044,
        k % 4 === 0 ? 0.43 : 0.162,
        0.05,
      ).rotation.z = -angle
    }
  }
  pack(pages)
  const skyMap = group(p)
  for (let i = 0; i < 65; i++) {
    const s = i % 2 ? 1 : -1
    let q: XYZ = [s * (5.7 + r() * 9), r() * 11.8 - 2, -r() * 151]
    for (let k = 0; k < 5; k++) {
      const b: XYZ = [q[0] + s * (r() - 0.24) * 4, q[1] + (r() - 0.35) * 3, q[2] - r() * 3.3]
      rod(skyMap, lit('#9177a8'), 0.012, q, b, 4)
      star(skyMap, lit('#ffdb8a', 2.7), ...q, 0.09 + r() * 0.34)
      q = b
    }
  }
  pack(skyMap)
  const orb = pack(planet(p, null))
  updates.push(saturn(orb))
  updates.push(
    scatter(
      p,
      orb,
      9,
      (o, i, t) => {
        o.position.set(i % 2 === 0 ? 7.4 : -7.58, 2.49 + 0.21 * Math.sin(t + i), -10.3 - i * 15.7)
        o.scale.setScalar(4.28 + 0.38 * Math.cos(i * 2))
        o.rotation.set(0.27 * Math.sin(t * 0.52 + i), t * 0.08 + i, 0.29 * Math.sin(t * 0.37 + i))
      },
      true,
    ),
  )
  const moon = group(p)
  ell(moon, lit('#ffc384', 2), 0, 0, 0, 0.34, 0.34, 0.34, 12)
  updates.push(
    scatter(
      p,
      pack(moon),
      9,
      (o, i, t) => {
        const s = i % 2 === 0 ? 1 : -1
        o.position.set(
          7.4 * s + 3.741 * Math.cos(t * 0.7 + i),
          2.49 + 3.741 * Math.sin(t * 0.7 + i),
          -8.9 - i * 15.7,
        )
      },
      true,
    ),
  )
  const tiny = pack(book(p, '#823d62'))
  updates.push(
    scatter(
      p,
      tiny,
      57,
      (o, i, t) => {
        const k = i % 2 ? 1 : -1
        o.position.set(
          k * (5.62 + 0.54 * Math.sin(t + i)),
          0.81 + Math.sin(1.7 * i + t * 0.64) * 4.52,
          -i * 2.54 - 0.65,
        )
        o.rotation.set(i * 0.51, t * 0.47 + i, t * 0.3 + i * 411)
        o.scale.setScalar(1.18 + 0.43 * Math.sin(i))
      },
      true,
    ),
  )
  return updates
}

function train(p: T.Group) {
  const r = rng(77),
    updates: Tick[] = []
  const horizon = group(p)
  const car = group(p)
  const track = group(p)
  boulevard(horizon, track, car)
  pack(horizon)
  updates.push((_t, d) => {
    horizon.position.z = -d * 0.92
  })
  for (const s of both) {
    const line = lit('#ffba69', 1.83)
    for (let i = 0; i < 16; i++) {
      const z = 4 - i * 10,
        x = s * (s > 0 ? 8.226 : 6.52)
      box(track, '#3d2540', x, 1.83, z, 0.218, 9, 0.315)
      box(track, '#2d233d', x, 5.88, z, 3.23, 0.186, 0.211)
      box(track, ink, x, 4.71, z, 2.175, 0.13, 0.212)
      for (let j = 0; j < 3; j++) {
        const x1 = x + (j - 1) * 1.24
        can(track, '#c66d50', x1, 6.11, z, 0.12, 0.12, 0.43, 9)
        pipe(
          track,
          ink,
          0.046,
          [
            [x1, 6.31, z],
            [x1, 5.62, z - 5],
            [x1, 6.31, z - 10],
          ],
          8,
          5,
        )
      }
      if (s < 0) {
        box(track, '#622d48', x + 0.84, 3.03, z, 1.73, 0.1, 0.161)
        box(track, line, x + 1.26, 2.88, z, 0.64, 0.226, 0.349)
        glow(p, '#ff9344', x + 1.26, 2.81, z + 0.34, 2.9, 0.52)
      }
    }
    box(track, '#54294e', s * 6.22, -3.61, -69, 4.1, 0.88, 154)
    for (let k = 0; k < 2; k++)
      box(track, k === 0 ? '#774056' : line, s * 1.82, -2.75 + k * 0.17, -69, 0.156, 0.196, 153)
    box(track, line, s * 4.21, -2.53, -69, 0.069, 0.04, 142)
  }
  for (let i = 0; i < 172; i++) box(track, '#482742', 0, -2.96, 4 - i * 0.86, 5.59, 0.145, 0.433)
  box(track, '#34273a', 0, -3.39, -69, 9, 0.525, 152)
  // Arched gantries throw the rail perspective back into the room.
  for (let i = 0; i < 7; i++) {
    const z = -12 - 22 * i
    box(track, '#351f42', 0, 5.55, z, 17.2, 0.52, 0.57)
    box(track, lit('#feb584', 2.42), 0, 5.24, z, 10.19, 0.091, 0.16)
    for (const s of both) box(track, '#49283e', s * (s > 0 ? 8.228 : 5.9), 1.2, z, 0.52, 8.6, 0.5)
  }
  pack(track)
  box(car, '#813450', 0, 0, 0, 2.57, 3.411, 8.05, 0.27)
  box(car, '#d68568', 0, 1.53, 0, 2.68, 0.47, 8.071, 0.227)
  box(car, '#361f39', 0, -1.702, 0, 2.71, 0.49, 8.12)
  for (let k = 0; k < 6; k++) {
    const z = -3.35 + k * 1.32
    box(car, '#301e38', -1.27, 0.316, z, 0.135, 1.65, 1.252, 0.06)
    box(car, lit(k % 2 ? '#fff3b5' : '#f4b890', 1.82), -1.348, 0.352, z, 0.054, 1.34, 1.014, 0.026)
    if (k % 3 !== 0) {
      ell(car, '#5d3252', -1.403, 0.588, z, 0.053, 0.244, 0.233, 10)
      ell(car, '#5d3252', -1.406, 0.03, z, 0.067, 0.397, 0.398, 11)
    }
  }
  box(car, '#efa06b', 0, -1.025, 0, 2.646, 0.134, 8.132)
  for (const s of both) {
    box(car, lit('#fdd994', 1.8), s * 0.569, 0.551, 4.027, 0.924, 1.18, 0.058, 0.029)
    ell(car, lit('#fff7b3', 3), s * 0.745, -0.67, 4.066, 0.145)
  }
  updates.push(
    scatter(
      p,
      pack(car),
      9,
      (o, i, t) => {
        o.position.set(6.363, -0.46, ((t * 10.8 + 6) % 74.7) - i * 8.3 - 72.9)
      },
      true,
    ),
  )
  const sakura = new Garden(2783)
  const trees = group(p)
  for (let j = 0; j < 18; j++) {
    const z = -j * 8.2,
      x = -7.13 - r() * 3
    rod(trees, '#391e36', 0.28, [x, -4, z], [x, 0.94, z])
    for (let k = 0; k < 5; k++) {
      const s = x + r() * 5 - 1.7,
        y = r() * 2.43 + 1.59
      rod(trees, '#532337', 0.127, [x, 0.395, z], [s, y, z])
      const crown = ell(
        trees,
        ['#d34b71', '#f58598', '#f17c97'][k % 3],
        s,
        y,
        z + r(),
        1.71,
        1.076,
        1.58,
        12,
      )
      sakura.canopy(crown, 'tree', 131)
    }
  }
  for (let j = 0; j < 175; j++) {
    const loc = v(-5.81 + r() * 0.426, -3.21, 3 - j * 0.864)
    sakura.grass(loc, 14, 1.24)
    if (j % 2 === 0) sakura.flower(loc.add(v(0.08, 0.86 + r() * 0.31, 0)), 0.18, '#ffad93')
  }
  updates.push(sakura.build(p))
  pack(trees)
  const petals = group(p)
  ell(petals, lit('#ffcccd', 1.52), 0, 0, 0, 0.092, 0.18, 0.03, 7)
  updates.push(
    scatter(
      p,
      pack(petals),
      292,
      (o, i, t) => {
        o.position.set(((i * 2.417 + t * 2.2) % 15) - 7.5, 5 - ((i * 1.37 + t * 1.1) % 9), -i * 0.5)
        o.rotation.set(i + t * 1.4, i + t, t * 0.59)
      },
      true,
    ),
  )
  return updates
}

export function place(scene: T.Scene, w: number) {
  const [top, horizon, low, fog, key, fill, rim] = skies[w]
  const atmosphere = sky(scene, top, horizon, low, w)
  lamps(scene, key, fill, '#fff1f5', rim)
  const p = group(scene)
  scene.fog = new T.FogExp2(fog, w === 4 ? 0.0129 : w === 1 ? 0.029 : 0.022)
  const motes = dots(
    p,
    217 + w,
    1940,
    [cream, fill, rim],
    w === 3 ? 0.135 : 0.092,
    v(28, 16, 158),
    w === 0 || w === 3,
  )
  motes.position.set(0, 1, -67)
  const ticks = [stacks, blue, garden, diary, train][w](p)
  return (t: number, d: number) => {
    atmosphere.minute.value = t
    motes.material.uniforms.clock.value = t
    for (const tick of ticks) tick(t, d)
  }
}
