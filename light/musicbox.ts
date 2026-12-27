import * as T from 'three'
import { islandSong } from '../music/score'
import type { Recipe } from '../worlds/recipe'
import { rng } from '../flight'
import { Garden } from './growth'
import { v, tau, type XYZ } from '../clay'

// The bulbs follow attacks from the same note list as the audio, also
// giving a readable pulse when sound has been turned off.
export function garland(p: T.Object3D, bulbs: XYZ[], w: Recipe, tint: string) {
  const { notes, repeat } = islandSong(w)
  const events = notes.filter((n) => n.gain >= 0.12 && n.key > 45)
  const g = new T.BufferGeometry(),
    power = new T.BufferAttribute(new Float32Array(bulbs.length), 1)
  power.setUsage(T.DynamicDrawUsage)
  const pos = bulbs.map(([x, y, z]) => [x, y - 0.072, z + 0.09]).flat()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('pulse', power)
  const mat = new T.ShaderMaterial({
    uniforms: { tone: { value: new T.Color(tint) } },
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float pulse;
      varying float energy;
      void main(){
        energy=pulse;
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp((.29+energy*.78)*projectionMatrix[1][1]*434./max(.5,-p.z),1.,131.);
      }`,
    fragmentShader: `
      varying float energy;
      uniform vec3 tone;
      void main(){
        vec2 p=2.*gl_PointCoord-1.;
        float r=length(p);
        float rays=pow(max(0.,1.-sqrt(abs(p.x*p.y))*3.),8.)*max(.0,1.-r);
        float v=.86*exp(-r*r*8.)+rays*1.591;
        gl_FragColor=vec4(mix(tone,vec3(1.84,1.05,.675),energy),v*(.23+.72*energy));
      }`,
  })
  p.add(new T.Points(g, mat))
  return (t: number) => {
    const x = t % repeat
    power.array.fill(0)
    for (const n of events) {
      const age = x - n.at
      if (age < -0.01 || age > 0.89) continue
      const k = (n.key * 3 + Math.round(n.pan * 6)) % bulbs.length
      for (const pass of [-1, 0, 1]) {
        const at = (k + pass + bulbs.length) % bulbs.length
        const energy = n.gain * 4.15 * Math.exp(-age * 4.8) * (pass === 0 ? 1 : 0.43)
        power.setX(at, Math.min(1, Math.max(power.getX(at), energy)))
      }
    }
    power.needsUpdate = true
  }
}

export function wildflowers(p: T.Object3D, w: Recipe, deck: number, rose: string, leaf: string) {
  const r = rng(w.layout * 693 + w.motifs[0] + 6)
  const bouquet = new Garden(79352 + w.layout)
  const ground = w.motifs[0]
  const garden = ground === 2 || ground === 5 || ground === 8
  const size = garden ? 0.437 : 0.276
  for (let i = 0; i < 53; i++) {
    const a = (i / 53) * tau
    if (i < 5 || i > 47 || (!garden && r() < 0.39)) continue
    const pos = v(Math.sin(a) * (1.98 + 0.342 * r()), deck - 0.031, Math.cos(a) * (1.53 + 0.18 * r()))
    bouquet.grass(pos, 7, size, ground === 8, leaf)
    if (i % 2 === 0)
      bouquet.flower(
        pos.add(v(0, size * 0.46, 0.019)),
        size * (0.187 + 0.117 * r()),
        i % 3 ? rose : '#fff9bd',
      )
  }
  return bouquet.build(p)
}
