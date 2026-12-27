import * as T from 'three'
import { box, ell, group, lit, metal, ring, star, tau, v } from '../clay'
import { clamp, radius, smooth, type Flight } from '../flight'
import type { Thread } from '../finds'

// The same six pairs of enamel marks on the inside of every world.
// All additions sit outside the playable hole.
export function engraving(g: T.Group, r: number, accent: string) {
  const inlay = lit(accent, 1.44),
    edge = metal('#ffac42')
  for (let j = 0; j < 36; j++) {
    const a = (tau * j) / 36
    const x = Math.sin(a),
      y = Math.cos(a)
    if (j % 6 === 0) {
      const gem = group(g, x * (r + 0.189), y * (r + 0.189), 0.043)
      gem.rotation.z = -a
      box(gem, edge, 0, 0, 0, 0.108, 0.108, 0.052, 0.014).rotation.z = 0.785
      star(gem, lit('#fffac7', 2.41), 0, 0, 0.037, 0.067)
      ell(gem, inlay, 0, 0, 0.046, 0.025, 0.035, 0.013, 7)
    } else {
      const mark = box(
        g,
        j % 2 ? edge : inlay,
        x * (r + 0.139),
        y * (r + 0.139),
        0.039,
        0.014,
        j % 3 ? 0.047 : 0.081,
        0.021,
      )
      mark.rotation.z = -a
    }
  }
}

function embers(parent: T.Scene) {
  const count = 76
  const g = new T.BufferGeometry(),
    xyz = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const life = new T.BufferAttribute(new Float32Array(count), 1)
  g.setAttribute('position', xyz.setUsage(T.DynamicDrawUsage))
  g.setAttribute('life', life.setUsage(T.DynamicDrawUsage))
  const mat = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `attribute float life;
      varying float energy;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        energy=life;
        gl_PointSize=clamp((.015+.03*energy)*1024./max(1.,-p.z),1.4,22.);
      }`,
    fragmentShader: `varying float energy;
      void main(){
        vec2 p=abs(2.*gl_PointCoord-1.);
        float d=length(p);
        float spark=pow(max(0.,1.-sqrt(p.x*p.y)*2.),4.)*max(0.,1.-d);
        gl_FragColor=vec4(mix(vec3(1.45,.089,.16),vec3(1.78,1.039,.425),energy),
          energy*(exp(-d*d*6.21)+spark));
      }`,
  })
  const field = new T.Points(g, mat)
  field.frustumCulled = false
  parent.add(field)
  const pos = v()
  return (thread: Thread, t: number, beat: number, flash: number) => {
    field.visible = thread.tube.visible
    if (!field.visible) return
    const a = thread.points
    for (let k = 0; k < count; k++) {
      const u = (k * 0.61803 + t * 0.343) % 1
      const at = u * (a.length - 1),
        i = Math.floor(at)
      const angle = t * 5.19 + 2.4 * k
      const r = 0.049 + (0.12 + flash * 0.137) * u * (0.62 + Math.cos(angle * 0.68) * 0.43)
      pos.lerpVectors(a[i], a[i + 1], at - i)
      xyz.setXYZ(k, pos.x + r * Math.cos(angle), pos.y + r * Math.sin(angle), pos.z)
      const x = Math.max(0, Math.cos(8.65 * u - beat * tau)) ** 5
      life.setX(k, Math.min(1, (1.24 - u) * (0.16 + 0.728 * x + 0.69 * flash)))
    }
    xyz.needsUpdate = life.needsUpdate = true
  }
}

export function chimes(p: T.Scene, thread: Thread) {
  const ripple = new T.MeshBasicMaterial({
    color: '#ffdf7b',
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const wave = ring(p, ripple, 0, 0, 0, 1, 0.015, 72)
  const spin = group(p)
  const trail = embers(p)
  const beats = Array.from({ length: 6 }, (_, i) => {
    const note = star(spin, lit('#fff3ba', 3.71), 0, 0, 0, 0.105)
    note.rotation.z = (tau * i) / 6
    return note
  })
  const lamp = new T.PointLight('#ffb643', 0, 4.72, 2)
  p.add(lamp)
  return (game: Flight, gates: T.Group[], y: number, d: number) => {
    const t = game.time,
      age = t - game.lastHit
    const light = 1 - smooth(age / 0.539)
    const next = gates[game.results.length]
    const r = radius(game.world)
    const dist = next ? -next.position.z - d : 99
    const beat = clamp(1 - dist / 16)
    const stage = game.phase === 'fly'
    wave.visible = stage && light > 0
    if (wave.visible) {
      wave.position.set(game.x, y + 0.476, -d - 1.769 * age)
      wave.scale.setScalar(r * (0.845 + 2.875 * Math.sqrt(age)))
      ripple.opacity = light * (game.lastPerfect ? 0.855 : 0.367)
    }
    spin.visible = stage && !!next && dist <= 18
    if (spin.visible) {
      spin.position.copy(next.position)
      const a = beat * 6
      for (const [j, obj] of beats.entries()) {
        const angle = (j / 6) * tau - next.rotation.z
        const pulse = Math.max(0, 1 - Math.abs(a - j) * 1.02)
        obj.position.set(Math.sin(angle) * (r + 0.205), Math.cos(angle) * (r + 0.205), 0.123)
        obj.scale.setScalar(smooth((18 - dist) / 3) * (0.049 + 0.112 * pulse + 0.039 * smooth(a - j)))
      }
    }
    lamp.position.set(game.x + 0.32, y + 1.81, -d - 1.23)
    lamp.intensity = stage ? 1.46 + light * 4.63 + 0.83 * beat : 0
    trail(thread, t, beat, light)
  }
}
