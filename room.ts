import * as T from 'three'
import {
  box,
  can,
  cream,
  ell,
  glow,
  gold,
  group,
  ink,
  lit,
  metal,
  pack,
  pipe,
  ring,
  rod,
  shade,
  star,
  tau,
  v,
  type XYZ,
} from './clay'
import { clamp, mix, rng, smooth, type Flight } from './flight'
import { hikari } from './hikari'
import { book, keepsake, screen, yarn, Thread } from './finds'
import { dots, lamps, sky } from './glass'
import { walnut, windows, details, weave, motes } from './light/study'

function mug(p: T.Object3D, i: number) {
  const c = ['#fb7559', '#55b3b0', '#f2c17c', '#e14844', '#8881d1'][i]
  const g = group(p)
  can(g, c, 0, 0.178, 0, 0.225, 0.198, 0.342)
  ring(g, cream, 0, 0.354, 0, 0.214, 0.016).rotation.x = Math.PI / 2
  can(g, '#4a2532', 0, 0.352, 0, 0.203, 0.203, 0.005)
  ring(g, c, 0.235, 0.184, 0, 0.099, 0.031, 24)
  ring(g, cream, 0, 0.292, 0, 0.223, 0.008).rotation.x = Math.PI / 2
  star(g, cream, 0, 0.171, 0.217, 0.059)
  return pack(g)
}
function plant(p: T.Group) {
  const g = group(p)
  can(g, '#c36c61', 0, 0.273, 0, 0.265, 0.225, 0.546)
  can(g, '#773544', 0, 0.534, 0, 0.276, 0.276, 0.043)
  can(g, '#e99683', 0, 0.468, 0, 0.305, 0.305, 0.091)
  const r = rng(81)
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12
    const leaf = group(g, 0, 0.61 + r() * 0.19, 0)
    leaf.rotation.y = a
    const span = 0.15 + r() * 0.32
    rod(leaf, '#528879', 0.018, [0, -0.32, 0], [span, 0.34, 0])
    ell(leaf, ['#5cbd96', '#399285', '#246363'][j % 3], span, 0.31, 0, 0.139, 0.292, 0.047, 12).rotation.z =
      -r() * 1.54
  }
  return g
}
function block(p: T.Group, x: number, z: number, w: number, h: number, i: number) {
  const g = group(p, x, h, z),
    r = rng(i * 96433 + 311)
  box(g, ['#30274d', '#382754', '#201e47'][i % 3], 0, -7, 0, w, 14, 1.65)
  box(g, '#574367', 0, 0.032, 0, w + 0.15, 0.12, 1.73)
  box(g, ink, 0.216, 0.28, 0, 0.8, 0.55, 0.7)
  for (let j = -w / 2 + 0.346; j < w / 2 - 0.15; j += 0.538) {
    for (let k = 0; k < 9; k++) {
      if (r() < 0.58) continue
      box(
        g,
        lit(['#ffc285', '#fff1bb', '#b091de', '#6384e1'][Math.floor(r() * 4)], 1.04 + r() * 1.7),
        j,
        -0.575 - 0.935 * k,
        0.833,
        0.272,
        0.432,
        0.025,
      )
    }
  }
  return g
}
function study(p: T.Scene) {
  const r = rng(214)
  const architecture = group(p)
  for (let k = 0; k < 17; k++) {
    const w = 0.507
    box(
      architecture,
      ['#76433d', '#884b41', '#804840'][k % 3],
      0,
      -0.109,
      -4.2 + k * w,
      24,
      0.215,
      w - 0.005,
      0.018,
    )
  }
  walnut(architecture)
  windows(architecture)
  // Night outside the window, behind the angled edge of the reading nook.
  for (let i = 0; i < 16; i++) block(architecture, -12 + i * 1.8, -13 - r() * 2, 2.27, 1.1 + r() * 3.49, i)
  for (let i = 0; i < 11; i++)
    block(architecture, -10 + i * 2.36, -8 - r() * 0.73, 2.41, -0.23 + r() * 2.23, i + 36)
  for (const s of [-1, 1]) {
    box(architecture, '#442440', s * 8.56, 2.3, -3.49, 7, 13, 0.41)
    box(architecture, '#78364b', 0, 2.83 + s * 2.42, -3.55, 10.4, 0.22, 0.45)
    box(architecture, '#301e37', s * 4.81, 2.47, -3.39, 0.3, 5.45, 0.41)
    box(architecture, '#301e37', s * 1.415, 2.9, -3.38, 0.117, 5.21, 0.27)
    for (let j = 0; j < 10; j++) {
      const x = s * (4.1 + 0.221 * j + 0.09 * Math.sin(j))
      can(
        architecture,
        j % 2 ? '#58264d' : '#703351',
        x,
        2.94,
        -2.989 + 0.144 * Math.sin(j),
        0.18,
        0.24,
        5.68,
        10,
      )
    }
  }
  box(architecture, '#3a233a', 0, 4.2, -3.42, 10.4, 0.11, 0.25)
  box(architecture, '#482139', 0, -0.55, -3.38, 11, 2.0, 0.34)
  box(architecture, '#753846', 0, 0.448, -3.05, 11, 0.154, 0.943, 0.065)
  // Warm strands pinned to the window frame.
  const wire: XYZ[] = []
  for (let i = 0; i <= 48; i++) {
    const x = -5 + 0.212 * i,
      y = 3.76 - 0.98 * Math.abs(Math.cos(0.73 * x + 0.15)),
      z = -2.76
    wire.push([x, y, z])
    if (i % 2) continue
    rod(architecture, ink, 0.012, [x, y, z], [x, y - 0.104, z])
    ell(architecture, lit('#ffe69e', 3.8), x, y - 0.14, z, 0.041, 0.071, 0.041, 10)
    glow(p, '#ff9548', x, y - 0.155, z + 0.07, 0.65, 0.67)
  }
  pipe(architecture, '#43243e', 0.016, wire, 94, 5)
  const lamp = group(architecture, 3.11, 0, -1.126)
  can(lamp, '#40243d', 0, 0.081, 0, 0.369, 0.457, 0.162)
  can(lamp, metal('#d78e63'), 0, 0.914, 0, 0.036, 0.036, 1.71)
  can(lamp, lit('#f78c47', 1.43), 0, 1.812, 0, 0.317, 0.673, 0.784, 32)
  for (let i = 0; i < 38; i++) {
    const c = Math.cos((i * tau) / 38),
      s = Math.sin((i * tau) / 38)
    rod(lamp, lit('#ffbe79', 1.38), 0.012, [0.323 * c, 2.196, 0.323 * s], [0.68 * c, 1.424, 0.68 * s], 5)
  }
  ring(lamp, lit('#ffe7af', 3.5), 0, 1.417, 0, 0.684, 0.021).rotation.x = 1.57
  ell(lamp, metal(gold), 0, 2.254, 0, 0.069)
  glow(p, '#ffa040', 3.11, 1.467, -0.65, 3.1, 0.47)
  for (const x of [-3.685, 3.753]) plant(architecture).position.set(x, 0.523, -2.73)
  const tel = screen(architecture)
  tel.position.set(-0.19, 1.04, -2.76)
  tel.rotation.y = -0.18
  tel.scale.setScalar(0.73)
  for (let i = 0; i < 22; i++) {
    const x = -4.18 + 0.222 * i
    if (x > -0.932) break
    const height = 0.69 + r() * 0.41
    const col = ['#5d2d49', '#663d67', '#334565', '#774451'][i % 4]
    box(architecture, col, x, 0.52 + height * 0.5, -2.833, 0.204, height, 0.45)
    for (let k = 0; k < 2; k++)
      box(architecture, '#ad7359', x, 0.633 + k * 0.06, -2.598, 0.166, 0.026, 0.018)
  }
  for (let k = 0; k < 3; k++) {
    const a = book(architecture, ['#27315a', '#a84147', '#43756f'][k], false)
    a.position.set(-2.92 - 0.04 * k, 0.126 + 0.245 * k, -0.66)
    a.rotation.set(-1.57, -0.22 - 0.19 * k, -1.57, 'YXZ')
    a.scale.setScalar(0.769)
  }
  plant(architecture).position.set(-3.28, 0, -1.9)
  // A corner of the keyboard seen in the prologue.
  const piano = group(architecture, -2.65, 0, 1.445)
  piano.rotation.y = -0.297
  box(piano, '#28182b', 0, 0.071, 0, 3.8, 0.185, 0.832, 0.053)
  for (let j = 0; j < 23; j++) {
    box(piano, '#f0d4b2', -1.757 + 0.155 * j, 0.171, 0.027, 0.148, 0.07, 0.621, 0.01)
    if (j % 7 !== 2 && j % 7 !== 6 && j < 22)
      box(piano, ink, -1.678 + 0.155 * j, 0.24, -0.094, 0.087, 0.069, 0.377, 0.014)
  }
  const rug = group(p, 1.01, 0.019, -0.014)
  for (const [k, c] of ['#3c2338', '#80415d', '#ad5860'].entries()) {
    const mat = can(rug, c, 0, k * 0.022, 0, 1.21 - 0.047 * k, 1.22 - 0.047 * k, 0.03, 54)
    mat.scale.z *= 0.81
  }
  weave(rug)
  const pull = details(lamp)
  pull.position.add(lamp.position)
  p.add(pull)
  pack(rug)
  pack(architecture)
  const string = group(p)
  pipe(
    string,
    '#f3233b',
    0.019,
    [
      [2.16, 0.122, 1.161],
      [1.75, 0.041, 1.527],
      [0.35, 0.041, 1.48],
      [-0.384, 0.034, 0.854],
      [-0.119, 0.035, 0.46],
      [0.156, 0.035, 0.673],
      [-0.45, 0.037, 1.068],
      [-1.756, 0.037, 0.547],
      [-2.681, 0.042, 1.32],
      [-1.368, 0.04, 2.57],
      [-0.064, 0.034, 2.96],
    ],
    82,
  )
  const ball = yarn(p)
  ball.position.set(2.114, 0.279, 1.18)
  const catShade = shade(p, 1.03, 0.099, 0.058, 3.02, 2.368, 0.81)
  const yarnShade = shade(p, 2.134, 0.009, 1.189, 0.915, 0.66, 0.85)
  shade(p, -2.69, 0.007, 1.582, 5, 1.64, 0.76)
  shade(p, -2.88, 0.007, -0.485, 2.666, 1.92)
  shade(p, 3.11, 0.012, -1.11, 1.457, 1.02)
  return { ball, string, rug, catShade, yarnShade, pull, light: motes(p) }
}

export class Room {
  scene = new T.Scene()
  cat = hikari(this.scene)
  sky = sky(this.scene, '#292461', '#86518a', '#292550')
  light = lamps(this.scene, '#ffe3bb', '#b2adff', '#e5e0ff', '#ffa660')
  city = dots(this.scene, 317, 1650, ['#bed1ff', '#fff3c4', '#f19c99'], 0.092, v(36, 18, 11), true)
  dust = dots(this.scene, 789, 188, ['#ffd484', '#ff9681'], 0.032, v(11, 9, 5))
  desk = study(this.scene)
  mugs: T.Group[] = []
  shadows: T.Mesh[] = []
  items: T.Group[] = []
  answer = new Thread(this.scene, '#6bfdff', 0.02, 45, 2.5)
  constructor() {
    const p = this.scene
    this.light.ceiling.intensity = 1.35
    const key = this.light.sun
    key.position.set(4.3, 6, 2.69)
    key.castShadow = true
    key.shadow.mapSize.set(1536, 1536)
    key.shadow.normalBias = 0.016
    key.shadow.bias = -0.00032
    Object.assign(key.shadow.camera, { near: 0.2, far: 19, left: -5, right: 5, bottom: -4, top: 4 })
    key.shadow.camera.updateProjectionMatrix()
    p.fog = new T.FogExp2('#331f52', 0.045)
    this.city.position.set(0, 3, -9.37)
    this.dust.position.set(0, 2, -1.5)
    const moon = ell(p, lit('#fff0c9', 2.65), 4.39, 3.51, -10.31, 0.796, 0.796, 0.796, 40)
    glow(p, '#ffc6ac', moon.position.x, moon.position.y, -9.55, 6.215, 0.54)
    const lamp = new T.PointLight('#ff8642', 8.8, 6, 2)
    lamp.position.set(2.94, 1.45, -0.68)
    const blue = new T.PointLight('#6d7cef', 6.8, 7)
    blue.position.set(-2, 2.5, -1.34)
    p.add(blue, lamp)
    for (let i = 0; i < 5; i++) {
      this.mugs.push(mug(p, i))
      this.shadows.push(shade(p, 0, 0.012, 0, 1.22, 1.12))
      for (let k = 0; k < 2; k++) this.items.push(keepsake(p, 2 * i + k))
    }
    p.traverse((m) => {
      if (m instanceof T.Mesh && !m.material.transparent && !m.material.isShaderMaterial) {
        m.castShadow = !m.material.isMeshBasicMaterial && !m.userData.soft
        m.receiveShadow = true
      }
    })
  }
  pose(game: Flight, cam: T.PerspectiveCamera, mouse: number) {
    const t = game.time
    const end = game.phase === 'end' || game.phase === 'return'
    const a = cam.aspect,
      narrow = clamp((1.365 - a) / 0.64),
      portrait = a < 1.045
    const dive = game.phase === 'dive' ? smooth(game.clock / 1.03) : 0
    const reveal = game.phase === 'return' ? smooth(game.clock / 2) : end ? 1 : 0
    const cat = this.cat.root
    cat.position.set(
      (portrait ? 0.208 : mix(1.247, 1.014, narrow)) + 0.018 * reveal,
      0.094,
      mix(0.053, 0.094, narrow) - reveal * 0.225,
    )
    cat.rotation.y = -0.68 + mouse * 0.19 + 0.123 * narrow
    cat.scale.setScalar(1.09 - 0.115 * reveal)
    this.cat.pose(t, 0, 0, mouse * 0.49 + 0.69 - 0.15 * narrow, 0.62)
    this.sky.minute.value = t
    this.city.material.uniforms.clock.value = t
    this.dust.material.uniforms.clock.value = t
    this.sky.edge.value.set('#523169').lerp(new T.Color('#ff9e72'), reveal)
    this.sky.topCol.value.set('#16144a').lerp(new T.Color('#7f7ace'), reveal)
    this.light.rimLight.intensity = 4.57 + reveal * 2.1
    this.light.sun.color.set('#ffdbb7').lerp(new T.Color('#ffefce'), reveal)
    this.light.sun.intensity = 2.18 + reveal * 0.83
    this.light.soft.intensity = 1.29 - 0.39 * reveal
    const x0 = cat.position.x
    const span = portrait ? 0.495 : mix(0.624, 0.492, narrow)
    for (let i = 0; i < 5; i++) {
      const m = this.mugs[i]
      const x = x0 + (i - 2) * span
      const ready = end ? (game.phase === 'end' ? 1 : smooth((game.clock - 0.32 * i) / 0.68)) : 0
      const size = mix(1, 0.793, narrow)
      m.scale.setScalar(Math.max(0.001, ready * size))
      m.position.set(x, 0.013, 1.392 - 0.068 * (i - 2) ** 2)
      m.rotation.y = -(i - 2) * 0.28 - 0.11
      m.visible = ready > 0
      const sh = this.shadows[i]
      sh.visible = m.visible
      sh.position.set(x, 0.014, m.position.z)
      sh.scale.set(size * ready, size * ready, 1)
      for (let j = 0; j < 2; j++) {
        const k = this.items[i * 2 + j]
        k.visible = ready > 0 && game.trips[i]?.pick === j
        k.position.set(x, 0.55 * size + 0.038 * Math.sin(t * 2.1 + i), m.position.z)
        k.rotation.set(-0.18, Math.sin(t * 1.45 + i) * 0.19, -0.12 * Math.cos(t * 0.94 + i))
        k.scale.setScalar(size * 0.32 * ready)
      }
    }
    this.desk.ball.visible = !end
    this.desk.string.visible = !end
    this.desk.ball.position.x = mix(2.114, 0.871, narrow)
    this.desk.yarnShade.position.x = this.desk.ball.position.x
    this.desk.yarnShade.visible = !end
    this.desk.rug.position.x = x0 - 0.217
    this.desk.catShade.position.x = x0 - 0.197
    this.desk.string.scale.x = 1 - 0.237 * narrow
    this.desk.string.position.x = this.desk.ball.position.x - 2.114 * this.desk.string.scale.x
    this.desk.pull.rotation.z = 0.065 * Math.sin(t * 2.27)
    this.desk.light(t)
    this.answer.tube.visible = end
    if (end) {
      const bell = this.cat.collar.localToWorld(v(0, -0.16, 0.59))
      this.answer.update((pt, u) => {
        pt.set(
          mix(4.3, bell.x, u),
          mix(2.1, bell.y, u) + Math.sin(u * 6.28 + t * 1.17) * 0.23 * Math.sin(Math.PI * u),
          mix(-0.87, bell.z, u) + 0.59 * Math.sin(Math.PI * u),
        )
      })
    }
    const pY = portrait
      ? mix(1.286, 1.668, clamp((0.94 - a) * 2.65)) - 0.328 * reveal
      : 0.898 + 0.037 * narrow
    const dist = (5.72 + 0.43 * reveal) * (portrait ? Math.max(1.162, 0.658 / a) : 1)
    Object.assign(this.scene.userData, { focus: dist + 0.37 - dive * 3.3, aperture: 5.87, radius: 0.226 })
    cam.fov = 40 + (portrait ? 9 : narrow * 8) - 8 * dive
    cam.position.set(mouse * 0.117 + dive * x0, 2.114 + 0.35 * narrow - 0.85 * dive, dist - 3.485 * dive)
    cam.lookAt(
      0.07 * mouse + x0 * dive + 0.256 * reveal * clamp((1.56 - a) * 2.26),
      pY + 0.018 * reveal - dive * (pY - 1),
      0,
    )
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
}
