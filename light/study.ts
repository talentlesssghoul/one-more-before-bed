import * as T from 'three'
import { rng } from '../flight'
import { mesh, tex, tau, can, lit, metal, ring, ell, box, group, glow, star, pack } from '../clay'

// Long, interrupted curls in each separate board, with a knot pulling
// nearby grain out of line. The same pattern controls grazing reflections.
export function walnut(parent: T.Object3D) {
  const r = rng(828)
  const W = 1536,
    H = 17 * 78
  const t = tex(W, H, (c) => {
    for (let i = 0; i < 17; i++) {
      const knot = 0.041 + r() * 0.91,
        spread = 0.075 + r() * 0.097,
        cy = 0.18 + 0.58 * r(),
        swirl = r() * 16
      c.save()
      c.translate(0, i * 78)
      c.beginPath()
      c.rect(0, 0, W, 78)
      c.clip()
      c.fillStyle = ['#945246', '#905041', '#82403a', '#955141', '#7d4242'][i % 5]
      c.fillRect(0, 0, W, 78)
      for (let j = 0; j < 130; j++) {
        const pos = r(),
          hue = r(),
          amp = 2 * r(),
          offset = r() * 0.019
        const a = j < 22 ? 0 : r() * 0.997,
          b = j < 22 ? 1 : a + 0.042 + r() * 0.38
        c.beginPath()
        for (let k = 0; k <= 65; k++) {
          const x = a + ((b - a) * k) / 65
          const y =
            pos * 78 +
            Math.sin(18 * x + pos * 9 + swirl) * amp +
            0.37 * Math.sin(x * 41 + swirl) +
            offset * 78
          const warp =
            21 * (pos > cy ? 1 : -1) * Math.exp(-(((x - knot) / spread) ** 2 + ((pos - cy) * 3.85) ** 2))
          c.lineTo(x * W, y + warp)
        }
        c.lineWidth = j < 6 ? 4.8 : 0.27 + r() * 1.527
        c.strokeStyle = hue > 0.52 ? '#ffbf75' : '#3a1220'
        c.globalAlpha = j < 6 ? 0.045 : 0.063 + r() * 0.127
        c.stroke()
      }
      for (let j = 0; j < 8; j++) {
        c.beginPath()
        c.ellipse(knot * W, cy * 78, 4 + j * 10.1, 1.47 + j * 0.98, 0, 0, tau)
        c.globalAlpha = 0.18 - j * 0.018
        c.lineWidth = 0.73 + r()
        c.strokeStyle = j % 2 ? '#ffb669' : '#301427'
        c.stroke()
      }
      c.globalAlpha = 0.71
      c.fillStyle = '#311326'
      c.fillRect(0, 0, W, 1.35)
      c.fillStyle = '#e78962'
      c.fillRect(0, 2, W, 0.81)
      c.restore()
    }
  })
  const material = new T.MeshStandardMaterial({
    map: t,
    roughness: 0.516,
    metalness: 0.023,
    bumpMap: t,
    bumpScale: 0.0031,
  })
  const deck = mesh(parent, new T.PlaneGeometry(10, 17 * 0.507), material, 0, -0.0009, -4.2 + 8 * 0.507)
  deck.rotation.x = -Math.PI / 2
}

export function weave(rug: T.Group) {
  const t = tex(512, 512, (c) => {
    c.translate(256, 256)
    const r = rng(278)
    c.fillStyle = '#a12f4b'
    c.fillRect(-256, -256, 512, 512)
    for (let j = 0; j < 187; j++) {
      c.beginPath()
      c.arc(0, 0, j * 1.39, 0, tau)
      c.strokeStyle = r() < 0.35 ? '#ea704f' : '#501e37'
      c.globalAlpha = 0.39 * r()
      c.lineWidth = 0.41 + r()
      c.stroke()
    }
    c.globalAlpha = 1
    for (let j = 0; j < 68; j++) {
      c.rotate(tau / 68)
      c.fillStyle = j % 2 ? '#e77b5e' : '#ffc279'
      c.beginPath()
      c.ellipse(215, 0, 6.7, 2.8, 0.49, 0, tau)
      c.fill()
      if (j % 2 === 1) continue
      c.beginPath()
      for (let i = 0; i < 8; i++) {
        const x = (i % 2 ? 3.2 : 9.9) * Math.sin((Math.PI * i) / 4)
        const y = (i % 2 ? 3.9 : 11.7) * Math.cos((Math.PI * i) / 4)
        c.lineTo(185 + x, y)
      }
      c.fill()
    }
  })
  const cloth = mesh(
    rug,
    new T.CircleGeometry(1.108, 86),
    new T.MeshStandardMaterial({
      map: t,
      bumpMap: t,
      bumpScale: 0.009,
      roughness: 0.89,
    }),
    0,
    0.061,
    0,
  )
  cloth.rotation.x = -Math.PI / 2
  cloth.scale.y = 0.81
  for (let i = 0; i < 3; i++) {
    const hem = ring(rug, i === 0 ? '#ffc477' : '#ed895d', 0, 0.064, 0, 1.074 - i * 0.071, 0.006, 80)
    hem.rotation.x = 1.571
    hem.scale.y *= 0.81
  }
}

export function details(lamp: T.Group) {
  // Lathed brass foot, two beaded rings and a swinging star pull.
  for (const [i, rad] of [0.451, 0.433, 0.367, 0.164, 0.083].entries()) {
    ring(
      lamp,
      metal(i === 0 ? '#b15934' : '#ffa65f'),
      0,
      [0.025, 0.086, 0.163, 0.209, 0.271][i],
      0,
      rad,
      0.013,
    ).rotation.x = 1.57
  }
  can(lamp, metal('#bd6751'), 0, 0.188, 0, 0.144, 0.22, 0.055)
  ell(lamp, metal('#ffbc7d'), 0, 0.233, 0, 0.099, 0.137, 0.099)
  can(lamp, metal('#efab69'), 0, 1.339, 0, 0.069, 0.048, 0.254)
  ring(lamp, lit('#ffca8a', 2.039), 0, 2.211, 0, 0.317, 0.014).rotation.x = Math.PI / 2
  const pull = group(lamp, 0.302, 1.41, 0.21)
  can(pull, metal('#ffbd61'), 0, -0.238, 0, 0.005, 0.005, 0.481, 6)
  for (let j = 0; j < 14; j++) ell(pull, metal('#efab69'), 0, -j * 0.033, 0, 0.014, 0.014, 0.014, 6)
  star(pull, metal('#ffb644'), 0, -0.512, 0, 0.078)
  star(pull, lit('#fff297', 1.96), 0, -0.512, 0.017, 0.039)
  return pack(pull)
}

export function windows(g: T.Group) {
  const r = rng(786)
  for (let i = 0; i < 24; i++) {
    const x = r() * 19 - 8,
      y = 0.48 + r() * 2.17
    const size = 0.027 + r() * 0.063
    ell(g, lit(i % 3 ? '#ffac73' : '#95e6ff', 4.63), x, y, -5.99, size, size, size, 6)
  }
  for (const side of [-1, 1]) {
    box(g, metal('#d37554'), 1.373 * side, 2.52, -3.204, 0.018, 4.17, 0.063)
    for (let i = 0; i < 3; i++) {
      const x = (1.35 + i * 1.028) * side
      const y = 0.516 + 0.046 * i
      box(g, metal('#c96953'), x, y, -2.58, 0.35, 0.025, 0.025)
    }
  }
}

export function motes(scene: T.Scene) {
  const r = rng(6149)
  const group = new T.Group()
  const knots: number[] = []
  const stars: T.Mesh[] = []
  for (let i = 0; i < 55; i++) {
    const size = 0.012 + 0.028 * r()
    const m = star(
      group,
      lit(i % 4 ? '#ffd69a' : '#fcc2df', 2.73),
      (r() - 0.5) * 7,
      r() * 3.88 + 0.3,
      -0.98 - r() * 2.24,
      size,
    )
    m.rotation.z = 0.39 * r()
    stars.push(m)
    knots.push(0.46 + 0.76 * r())
  }
  scene.add(group)
  const beam = glow(scene, '#ff8b34', 3.054, 1.296, -0.664, 1.22, 0.35)
  return (t: number) => {
    for (let i = 0; i < stars.length; i++) {
      const o = stars[i]
      const a = t * knots[i] + i * 5.37
      const k = (0.002 + Math.pow(Math.max(0, Math.sin(a)), 9) * 0.026) * knots[i]
      o.scale.setScalar(k)
      o.visible = k > 0.0041
      o.rotation.z = t * 0.19 + i
    }
    beam.material.opacity = 0.254 + 0.034 * Math.sin(t * 3.67) + 0.028 * Math.cos(t * 2.91)
    group.position.y = 0.084 * Math.sin(0.72 * t)
  }
}
