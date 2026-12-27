import * as T from 'three'
import { Thread } from './finds'
import { box, ell, group, metal, pipe, ring, star, gold, lit, mesh, pack } from './clay'
import { smooth, mix } from './flight'
import { fleece, iris, tufts } from './light/coat'

const coat = '#aa98a1',
  stripe = '#514563',
  bib = '#fff0d5',
  rose = '#f68787'
const squash = (x: number) => Math.exp(-x * x)

function fur(head: boolean) {
  const geo = new T.SphereGeometry(1, head ? 88 : 44, head ? 56 : 32)
  const p = geo.attributes.position,
    colors = new Float32Array(p.count * 3)
  const dark = new T.Color(stripe),
    cream = new T.Color(bib),
    grey = new T.Color(coat),
    col = new T.Color()
  for (let i = 0; i < p.count; i++) {
    const xx = p.getX(i),
      x = Math.abs(xx),
      y = p.getY(i),
      z = p.getZ(i)
    col.copy(grey)
    if (head) {
      const brow = Math.max(0, 1 - Math.abs(y - 0.68) * 2)
      const cheek = squash((y + 0.18) / 0.49)
      const bands = x - 0.21 * y
      const face = smooth((z + 0.17) * 3)
      const mark = Math.max(
        squash((bands - 0.35) / 0.073),
        squash((bands - 0.1) / 0.075),
        squash(x / 0.052),
      )
      const bars = Math.max(
        ...[-0.28, -0.035, 0.22].map((u) => squash((y - u - 0.15 * z) / 0.065) * smooth((x - 0.51) * 3.8)),
      )
      col.lerp(
        dark,
        Math.max(
          mark * (0.18 + 0.82 * brow) * smooth((y - 0.2) * 5),
          bars,
          0.95 * smooth((-z - 0.5) * 2.4) * squash(Math.sin(x * 7 - y * 0.6) / 0.43),
        ),
      )
      col.lerp(
        cream,
        Math.max(
          smooth((-y - 0.03 - Math.pow(x * 0.76, 2)) * 4.8) * face,
          0.78 * squash(x / 0.19) * squash((y + 0.06) / 0.5) * face,
        ),
      )
      p.setXYZ(i, xx * 0.69 * (1 + 0.075 * cheek), y * 0.597, z * 0.58 + 0.065 * face * cheek)
    } else {
      col.lerp(dark, 0.9 * squash(Math.sin(9 * z + 0.9 * y) / 0.54) * smooth((y + 0.44) * 2))
      col.lerp(cream, smooth((-y - 0.28) * 3))
    }
    col.multiplyScalar(0.83 + 0.17 * y + 0.12 * Math.max(0, z)).toArray(colors, i * 3)
  }
  geo.setAttribute('color', new T.BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}
function ear(g: T.Group, side: number) {
  const pivot = group(g, side * 0.434, 0.31, 0.008)
  // Pinched, rounded triangular ear. A second surface forms the pink hollow.
  for (let k = 0; k < 2; k++) {
    const shape = new T.Shape()
    shape.moveTo(-0.235, -0.076)
    shape.quadraticCurveTo(-0.25, 0.045, -0.06, 0.435)
    shape.quadraticCurveTo(0.01, 0.56, 0.091, 0.426)
    shape.quadraticCurveTo(0.255, 0.096, 0.237, -0.058)
    shape.quadraticCurveTo(0, -0.113, -0.235, -0.076)
    const a = mesh(
      pivot,
      new T.ExtrudeGeometry(shape, {
        steps: 1,
        depth: k ? 0.018 : 0.122,
        bevelEnabled: true,
        bevelSize: k ? 0.022 : 0.052,
        bevelThickness: k ? 0.013 : 0.068,
        bevelSegments: 4,
      }),
      k ? '#e4858d' : '#76637a',
      0,
      k ? 0.038 : 0,
      k ? 0.187 : -0.012,
    )
    if (k) a.scale.set(0.73, 0.73, 1)
  }
  tufts(pivot, side)
  return pack(pivot)
}
function face(parent: T.Group) {
  const head = group(parent, 0, 1, 0.405)
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 })
  fleece(mesh(head, fur(true), mat), true)
  const gaze: T.Vector2[] = []
  const mask = group(head),
    eyes: T.Group[] = [],
    lids: T.Group[] = [],
    ears: T.Group[] = []
  for (const s of [-1, 1]) {
    const rim = group(head, 0.279 * s, 0.035, 0.556)
    rim.rotation.y = 0.39 * s
    lids.push(rim)
    const eye = group(head, 0.279 * s, 0.035, 0.56)
    eye.rotation.y = 0.39 * s
    ell(eye, '#341e38', 0, 0.023, 0, 0.155, 0.185, 0.064, 32)
    gaze.push(iris(eye, s))
    eyes.push(pack(eye))
    pipe(
      rim,
      '#362036',
      0.016,
      [
        [-0.13, -0.005, 0.031],
        [0, 0.036, 0.073],
        [0.14, 0.005, 0.028],
      ],
      12,
    )
    ears.push(ear(head, s))
    ell(mask, bib, s * 0.104, -0.171, 0.63, 0.153, 0.115, 0.085, 26)
    ell(mask, '#f9a083', s * 0.434, -0.139, 0.491, 0.092, 0.045, 0.025).rotation.y = s * 0.59
    for (let i = 0; i < 3; i++) {
      ell(mask, '#bc7b76', s * (0.151 + 0.036 * (i % 2)), -0.17 + 0.045 * (i - 1), 0.705, 0.009)
      pipe(
        mask,
        '#fff3de',
        0.005,
        [
          [s * 0.178, -0.19 + 0.039 * i, 0.676],
          [s * 0.54, -0.19 + 0.063 * i, 0.65],
          [s * (0.92 - 0.039 * i), -0.29 + 0.126 * i, 0.58],
        ],
        15,
        4,
      )
    }
    pipe(
      mask,
      '#452035',
      0.0095,
      [
        [0, -0.169, 0.721],
        [s * 0.081, -0.216, 0.718],
        [s * 0.135, -0.19, 0.706],
      ],
      10,
    )
  }
  ell(mask, '#813e49', 0, -0.115, 0.715, 0.078, 0.047, 0.032, 20)
  ell(mask, '#f99186', 0, -0.105, 0.726, 0.063, 0.03, 0.025)
  pack(mask)
  return { head, eyes, ears, lids, gaze }
}

export function hikari(parent: T.Object3D) {
  const root = group(parent)
  const torso = group(root, 0, 0.58, 0)
  const body = mesh(
    torso,
    fur(false),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.79 }),
    0,
    0,
    -0.08,
  )
  body.scale.set(0.526, 0.48, 0.796)
  fleece(body, false)
  const { head, eyes, ears, lids, gaze } = face(root)
  const paws: T.Group[] = []
  for (const hind of [false, true]) {
    for (const s of [-1, 1]) {
      const leg = group(root, s * (hind ? 0.34 : 0.258), 0.47, hind ? -0.46 : 0.36)
      ell(leg, coat, 0, -0.097, 0.014, 0.175, 0.322, 0.207, 22)
      ell(leg, stripe, 0, -0.153, 0.017, 0.179, 0.047, 0.207)
      ell(leg, bib, 0, -0.34, 0.095, 0.187, 0.146, 0.249, 24)
      for (let i = -1; i <= 1; i++) {
        ell(leg, bib, i * 0.084, -0.361, 0.237, 0.084, 0.102, 0.122)
        ell(leg, rose, i * 0.095, -0.452, 0.21, 0.041, 0.03, 0.045)
      }
      ell(leg, rose, 0, -0.482, 0.061, 0.086, 0.025, 0.073)
      paws.push(pack(leg))
    }
  }
  const collar = group(root, 0, 0.801, 0.3)
  const band = ring(collar, '#ed2645', 0, 0, 0, 0.444, 0.11)
  band.rotation.x = 1.36
  ell(collar, '#bc0a32', 0, -0.09, -0.49, 0.139, 0.135, 0.124)
  ell(collar, metal(gold), 0, -0.159, 0.54, 0.128)
  ring(collar, metal('#d38b41'), 0, -0.14, 0.541, 0.131, 0.012).rotation.x = Math.PI / 2
  ell(collar, '#583039', 0, -0.204, 0.655, 0.026)
  ring(collar, metal('#ffc269'), 0, -0.039, 0.548, 0.046, 0.011, 21)
  pipe(
    collar,
    '#7b3221',
    0.006,
    [
      [0, -0.221, 0.648],
      [0, -0.252, 0.631],
      [0, -0.285, 0.574],
    ],
    8,
    5,
  )
  ell(collar, lit('#ffdc8a', 1.86), -0.068, -0.08, 0.612, 0.012, 0.017, 0.009)
  for (let j = 0; j < 17; j++) {
    const a = (j - 8) * 0.165
    ell(
      collar,
      '#ffb38c',
      0.534 * Math.sin(a),
      -0.064 + 0.112 * Math.cos(a),
      0.011 + 0.523 * Math.cos(a),
      0.017,
      0.007,
      0.009,
      7,
    ).rotation.y = a
  }
  star(collar, lit('#ffdf94', 2), 0, -0.071, -0.6, 0.093)
  pack(collar)
  const tail = new Thread(root, coat, 0.108, 52, 1)
  const tg = tail.tube.geometry
  const count = tg.attributes.position.count,
    col = new Float32Array(3 * count)
  for (let i = 0; i < count; i++) {
    const t = Math.floor(i / tail.sides) / 52
    const c = new T.Color(coat).lerp(new T.Color(stripe), 0.96 * smooth(0.6 + 1.5 * Math.cos(t * 23)))
    c.lerp(new T.Color(bib), smooth((t - 0.827) * 15)).toArray(col, 3 * i)
  }
  tg.setAttribute('color', new T.BufferAttribute(col, 3))
  tail.tube.material.dispose()
  tail.tube.material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.79,
    side: T.DoubleSide,
  })
  const tip = ell(root, bib, 0, 0, 0, 0.108, 0.108, 0.108, 18)
  const bag = group(root, 0, 1.042, -0.263)
  // The scarlet reel and its brass eyelet stay above the tabby's shoulders.
  for (const s of [-1, 1]) {
    const strap = ring(bag, '#ad1535', 0, -0.474, 0.191 * s, 0.506, 0.046, 29)
    strap.scale.y *= 1.021
  }
  bag.visible = false
  box(bag, '#a70e32', 0, 0, 0, 0.816, 0.36, 0.756, 0.148)
  box(bag, '#eb2441', 0, 0.106, 0.071, 0.831, 0.32, 0.613, 0.127)
  box(bag, '#ff6645', 0, 0.19, -0.255, 0.72, 0.119, 0.154, 0.056)
  box(bag, metal(gold), 0, 0.084, -0.361, 0.18, 0.152, 0.048, 0.029)
  star(bag, lit('#fff1a6', 2.4), 0, 0.275, 0.029, 0.175, 5).rotation.x = -1.571
  ring(bag, metal('#ffb438'), -0.456, 0.077, -0.157, 0.112, 0.033, 22)
  const roll = ring(bag, '#f8264b', -0.423, 0.017, -0.057, 0.137, 0.051, 22)
  roll.rotation.y = 0.63
  // A rolled map and saddle stitching, visible from the chase camera.
  for (const sign of [-1, 1]) {
    const x = sign * 0.256
    box(bag, '#812637', x, 0.007, -0.369, 0.084, 0.236, 0.039, 0.015)
    box(bag, metal('#ffa748'), x, 0.036, -0.392, 0.097, 0.072, 0.031, 0.012)
    box(bag, '#692333', x, 0.036, -0.409, 0.054, 0.032, 0.01, 0.004)
    ell(bag, metal('#ffb15c'), x, -0.063, -0.398, 0.018)
    for (let j = 0; j < 4; j++)
      box(bag, '#ffad75', sign * (0.124 + 0.054 * j), 0.19, -0.336, 0.031, 0.01, 0.007)
    const trim = ring(bag, '#eead65', sign * 0.184, 0.189, -0.246, 0.08, 0.011, 18)
    trim.rotation.y = 1.571
  }
  star(bag, lit('#fff0ac', 2.83), 0, 0.092, -0.397, 0.066, 4)
  pack(bag)
  return {
    root,
    collar,
    bag,
    pose(t: number, air: number, lean: number, look: number, sit: number = 0) {
      const breath = Math.sin(t * 2.34)
      torso.scale.y = 1 + 0.023 * breath + sit * 0.18
      torso.rotation.x = -0.21 * sit
      const blink = 1 - smooth((Math.abs(((t + 0.3) % 4.22) - 3.6) - 0.014) / 0.104)
      const sleepy = 0.97 * smooth(Math.sin(0.64 * t) * 2 - 0.76) * (1 - air) * (1 - sit)
      head.position.y = 0.989 + 0.11 * sit + 0.013 * breath - 0.26 * air
      head.position.z = 0.465 + 0.29 * air
      head.rotation.set(
        0.056 + 0.04 * Math.sin(1.7 * t) - 0.09 * air + 0.11 * sleepy,
        look * 0.52 + 0.08 * Math.sin(t),
        -0.05 * Math.sin(t * 1.03) + lean * 0.14,
      )
      collar.position.set(0, 0.578 + 0.05 * sit, 0.351 + 0.15 * air)
      bag.position.y = 1.057 + sit * 0.052 + 0.017 * breath + 0.033 * Math.sin(7 * t) * air
      bag.rotation.x = 0.256 - sit * 0.073
      for (let i = 0; i < 2; i++) {
        const s = i * 2 - 1
        eyes[i].scale.y = Math.max(0.012, 1 - Math.max(blink, sleepy))
        gaze[i].set(
          0.089 * Math.tanh(look) + 0.029 * Math.sin(t * 1.61),
          0.033 * Math.sin(t * 2.15) - 0.068 * sleepy,
        )
        eyes[i].visible = eyes[i].scale.y > 0.17
        lids[i].visible = !eyes[i].visible
        ears[i].rotation.z =
          -s *
          (0.32 +
            air * 0.21 +
            0.06 * Math.sin(t * 2.3 + s) +
            0.14 * Math.pow(Math.max(0, Math.cos(t * 4.5 + s)), 21))
        ears[i].rotation.x = -air * 0.63
      }
      paws.forEach((leg, i) => {
        const s = i % 2 ? 1 : -1
        const f = i < 2 ? 1 : -1
        leg.rotation.x = -f * mix(i < 2 ? 0.22 : 0, 1.41 + 0.22 * Math.cos(t * 7 + s * 1.4 + f), air)
        leg.rotation.z = s * air * (0.27 + 0.19 * Math.sin(t * 6 + f + s))
        leg.position.y = 0.46 + air * 0.019
        leg.position.z = (i < 2 ? 0.382 : -0.42) + f * air * 0.092
      })
      tail.update((p, u) => {
        const a = Math.sin(t * 2.31 - u * 3.22)
        const arc = u * 2.77
        const x = mix(0.72 * (1 - Math.cos(arc)), 0.29 * u + 0.434 * u * a + 0.23 * lean * u, air)
        const y = mix(
          0.5 + 0.38 * Math.sin(u * 2.41) + 0.23 * a * u,
          0.49 - 0.42 * Math.sin(u * 2.38) + 0.3 * Math.sin(t * 3.88 - 4 * u) * u,
          air,
        )
        const z = mix(-0.617 - 0.611 * Math.sin(arc * 1.29), -0.594 - 1.55 * u, air)
        p.set(x, y, z)
      })
      tg.computeVertexNormals()
      tip.position.copy(tail.points[tail.points.length - 1])
    },
  }
}
