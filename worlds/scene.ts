import * as T from 'three'
import { group, ell, star, shade, glow, dispose, pack, lit, v } from '../clay'
import { lamps, dots } from '../glass'
import { hikari } from '../hikari'
import { weather, cloudField } from '../light/weather'
import { rng } from '../flight'
import { seed, type Recipe } from './recipe'
import { island, palettes } from './miniatures'

export function backdrop(scene: T.Scene, w: Recipe, run = false) {
  const b = palettes[w.skin],
    r = rng(seed(w)),
    a = group(scene)
  const dome = new T.Mesh(
    new T.SphereGeometry(4, 32, 16),
    new T.ShaderMaterial({
      uniforms: {
        field: { value: cloudField() },
        minute: { value: 0 },
        phase: { value: (seed(w) % 101) / 101 },
        hill: { value: new T.Color(b.rim) },
        night: { value: new T.Color(b.top) },
        under: { value: new T.Color(b.bottom) },
        cool: { value: new T.Color(b.ice) },
        fall: { value: run ? 0.13 : 0.308 },
      },
      depthWrite: false,
      side: T.BackSide,
      vertexShader: `varying vec3 dir; void main(){dir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*dir,1.);gl_Position=p.xyww;}`,
      fragmentShader:
        weather +
        `varying vec3 dir;
    uniform float phase;
    uniform vec3 hill,night,under,cool;
    uniform float fall;
    void main(){
       vec3 d=normalize(dir);float h=d.y+fall;
       vec3 c=mix(under,night,smoothstep(-.22,.08,h));
       float cloud=h+.046+.03*cos(d.x*7.-.48)+.009*sin(d.x*11.);
       c+=hill*.42*exp(-abs(cloud)*8.98);
       c+=cool*.076*exp(-abs(cloud-.025)*15.0);
       c+=hill*.059*(1.+sin(d.x*14.-h*29.))*exp(-abs(h)*7.);
       vec2 p=d.xy/max(.46,-d.z)+vec2(phase,.781*fall);
       vec3 bow=milkyWay(p+vec2(-.7,.24),hill*.38);
       float fold=.12*sin(d.x*5.1+phase*8.1+minute*.077)+.061*mist(p*18.);
       float haze=exp(-abs(h+fold-.09)*9.);
       c+=bow*.483+cool*.119*haze;
       float n=billows(p*vec2(14.,4.)+vec2(minute*.015,.045));
       c+=cool*pow(n,2.3)*smoothstep(-.19,.147,h)*haze*.415;
       c=clouds(vec2(p.x,-h-.09),c,hill*.537+cool*.19);
       gl_FragColor=vec4(c*mix(.51,1.,smoothstep(-.46,.12,d.x)),1.);
    }`,
    }),
  )
  dome.renderOrder = 11
  dome.frustumCulled = false
  scene.add(dome)
  const { sun, ceiling, rimLight } = lamps(scene, '#ffe0bc', b.spark, '#ffeaf5', b.ice)
  ceiling.intensity = 1.36
  rimLight.intensity = 3.75
  if (!run) {
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.bias = -0.00032
    sun.shadow.normalBias = 0.009
    Object.assign(sun.shadow.camera, { near: 0.4, far: 23, left: -6, right: 6, top: 6, bottom: -6 })
    sun.shadow.camera.updateProjectionMatrix()
  }
  const mist = group(a)
  const ornaments = group(a)
  const disk = ell(a, lit('#fff0be', 1.82), 8.01, 1.674, -10, 1.149, 1.149, 1.149, 42)
  glow(a, b.spark, disk.position.x, disk.position.y, -8.4, 7.35, 0.73)
  for (let j = 0; j < 85; j++) {
    const x = (r() - 0.5) * 38,
      y = r() * 9 - 1.021,
      z = -4 - r() * 10
    const s = r() ** 2 * 0.116 + 0.032
    star(ornaments, lit(j % 2 ? b.spark : '#fff6df', 2.24), x, y, z, s)
  }
  for (let i = 0; i < 25; i++) {
    const x = (r() - 0.5) * 45,
      y = -7.74 + r() * 3.16,
      z = -7 - r() * 11
    for (let k = -3; k <= 3; k++) {
      const sz = 0.5 + 0.46 * r() + 0.54 * Math.cos(k * 0.912)
      ell(mist, i % 3 ? b.roof : b.bottom, x + k * 1.017, y + r() * 0.416, z, sz + 0.5, sz, sz, 10)
    }
  }
  pack(mist)
  pack(ornaments)
  const dust = dots(a, seed(w) + 387, 1250, ['#fffac9', b.ice, b.spark], 0.062, v(34, 23, 39), false)
  dust.position.set(0, 0, -6)
  scene.fog = new T.FogExp2(b.bottom, run ? 0.019 : 0.021)
  return {
    update: (t: number, d = 0) => {
      dome.material.uniforms.minute.value = t
      dust.material.uniforms.clock.value = t
      mist.position.set(0.46 * Math.sin(t * 0.138), -0.28 * Math.sin(t * 0.231) - (run ? 4 : 2), 0)
      a.position.z = -d
      if (run) a.position.y = 2.39
    },
    free: () => sun.shadow.dispose(),
  }
}
export class Globe {
  scene = new T.Scene()
  cat = hikari(this.scene)
  art: ReturnType<typeof island>
  sky: ReturnType<typeof backdrop>
  musicClock?: number
  yaw = -0.24
  pitch = 0.331
  drag = false
  spin = 0
  constructor(w: Recipe) {
    this.sky = backdrop(this.scene, w)
    this.art = island(this.scene, w)
    const { root, deck } = this.art
    root.add(this.cat.root)
    const rail = w.motifs[1] === 4
    const platform = w.motifs[0]
    this.cat.root.position.set(
      rail ? 1.18 : 1.145,
      platform === 3 ? (rail ? 0.198 : 0.277) : deck + 0.025,
      rail ? (platform === 3 ? 1.25 : 1.765) : 1.077,
    )
    this.cat.root.scale.setScalar(platform === 3 ? 0.696 : 0.78)
    const a = this.cat.root.position
    shade(root, a.x, a.y + 0.017, a.z, 1.685, 1.186, 0.82)
    root.traverse((m) => {
      if (m instanceof T.Mesh && !m.material.transparent && !m.material.isMeshBasicMaterial) {
        m.castShadow = true
        m.receiveShadow = true
      }
    })
  }
  pose(c: T.PerspectiveCamera, t: number, full = false) {
    const portrait = !full && c.aspect < 0.982
    const square = !full && c.aspect < 1.4
    const width = full ? 10.07 : portrait ? 10.08 : square ? 14.57 : 15.15
    const h = Math.max(full ? 7.75 : portrait ? 12.51 : 7.59, width / c.aspect)
    const ang = this.yaw + (this.drag ? 0 : 0.079 * Math.sin(t * 0.355))
    this.art.root.rotation.y = ang
    this.art.root.position.set(
      full || portrait ? 0 : h * c.aspect * 0.176,
      full ? 0.03 : portrait ? h * 0.075 : 0,
      0,
    )
    this.art.update(t)
    this.art.pulse?.(this.musicClock ?? t)
    this.cat.root.rotation.y = -0.18 - 0.19 * Math.sin(0.65 * t)
    this.cat.pose(t, 0, 0, 0.46 * Math.sin(t * 0.57), 0.72)
    this.sky.update(t)
    const focus = 0.812
    const z = h / (2 * Math.tan((0.5 * 32 * Math.PI) / 180))
    Object.assign(this.scene.userData, { focus: z + 2.12, aperture: 6.39, radius: 0.55 })
    c.fov = 32
    c.position.set(0, focus + Math.sin(this.pitch) * z, Math.cos(this.pitch) * z)
    c.lookAt(0, focus, 0)
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
  }
  free() {
    this.sky.free()
    dispose(this.scene)
  }
}
