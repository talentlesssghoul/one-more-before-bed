import * as T from 'three'
import { can, ell, group, ring, rod, lit, star, glow, metal, v, dispose } from '../clay'
import { island, palettes } from '../worlds/miniatures'
import type { Recipe } from '../worlds/recipe'
import { smooth } from '../flight'

// An ornament hangs in the room after a flight. Anchor the cord on the
// camera plane so the little world stays clear of the cat in either layout.
export function anchor(aspect: number) {
  const tall = aspect < 1.045
  return {
    x: tall ? 0.777 : 0.549,
    y: tall ? 0.446 : 0.199,
    r: tall ? Math.min(0.145 * aspect, 0.086) : Math.min(0.103, aspect * 0.086),
  }
}

export class Charm {
  root
  toy
  art
  dust
  clock = 0
  constructor(scene: T.Scene, w: Recipe, total: number) {
    const root = (this.root = group(scene))
    const toy = (this.toy = group(root))
    const palette = palettes[w.skin]
    const metalGold = metal('#cc7923')
    const trim = lit('#ffc971', 1.8)
    rod(root, metalGold, 0.014, [0, 0, 0], [0, 11, 0], 8)
    rod(root, trim, 0.005, [0.008, 0, 0.015], [0.008, 11, 0.015], 6)
    ring(toy, metalGold, 0, 1.142, 0, 0.126, 0.029)
    can(toy, metalGold, 0, 1, 0, 0.174, 0.224, 0.147, 20)
    can(toy, trim, 0, 1.073, 0, 0.176, 0.187, 0.028, 20)
    can(toy, trim, 0, 0.94, 0, 0.228, 0.229, 0.028, 20)
    const sky = ell(toy, lit(palette.top, 1.08), 0, 0, 0, 0.989, 0.989, 0.989, 48)
    sky.material = (sky.material as T.Material).clone()
    sky.material.userData.keep = false
    ;(sky.material as T.Material).side = T.BackSide
    this.art = island(toy, w, false)
    this.art.root.scale.setScalar(0.213)
    this.art.root.position.y = -0.175
    ring(toy, trim, 0, 0, 0.024, 0.994, 0.011, 80)
    const glass = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec3 n;varying vec3 eye;void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);eye=normalize(-p.xyz);
        n=normalMatrix*normal;gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `varying vec3 n;varying vec3 eye;void main(){
        vec3 f=normalize(n);float edge=pow(1.-max(0.,dot(f,normalize(eye))),2.25);
        float light=pow(max(0.,dot(f,normalize(vec3(-.56,.7,.55)))),62.);
        float dot2=pow(max(0.,dot(f,normalize(vec3(.59,.44,.58)))),180.);
        gl_FragColor=vec4(mix(vec3(.69,.78,1.),vec3(1.,.78,.49),.65+f.y*.35),.024+.7*edge+.92*light+.77*dot2);
      }`,
    })
    const dome = new T.Mesh(new T.SphereGeometry(1, 48, 32), glass)
    dome.renderOrder = 20
    toy.add(dome)
    this.dust = Array.from({ length: 28 }, (_, i) =>
      ell(toy, lit(i % 2 ? palette.spark : '#fffadb', 2.14), 0, 0, 0, 0.01, 0.01, 0.01, 6),
    )
    for (let i = 0; i < total; i++) {
      const a = (i - (total - 1) / 2) * 0.199
      star(toy, trim, 0.695 * Math.sin(a), -0.69 * Math.cos(a), 0.561, 0.058, 5)
    }
    glow(toy, palette.spark, 0, 0, -0.81, 3.2, 0.33)
    glow(toy, palette.rim, 0, -0.41, -0.1, 2.32, 0.32)
    this.root.visible = false
  }
  pose(c: T.PerspectiveCamera, t: number) {
    const mount = anchor(c.aspect)
    const depth = 3.64
    const height = 2 * depth * Math.tan((c.fov * Math.PI) / 360)
    const radius = height * mount.r
    const b = this.root
    b.visible = true
    const time = t - this.clock
    const drop = (1 - smooth(time / 0.92)) * 0.7
    b.position.copy(
      c.localToWorld(
        v((mount.x - 0.5) * height * c.aspect, (0.5 - mount.y + drop) * height + radius * 1.14, -depth),
      ),
    )
    b.quaternion.copy(c.quaternion)
    b.rotateZ(0.124 * Math.cos(4.5 * time) * Math.exp(-0.72 * time) + 0.017 * Math.sin(t * 1.33))
    b.scale.setScalar(radius)
    this.toy.position.y = -1.14
    this.art.root.rotation.set(0.246, 0.55 * Math.sin(time * 0.63) - 0.04, 0.009, 'YXZ')
    this.art.update(t)
    this.dust.forEach((m, i) => {
      const a = i * 2.4 + t * 0.34,
        y = 1.75 - ((t * (0.104 + (i % 3) * 0.051) + 0.347 * i) % 1.75) - 0.875
      const r = Math.sqrt(0.86 - y * y) * (0.68 + 0.22 * Math.cos(i))
      m.position.set(Math.sin(a) * r, y, Math.cos(a) * r)
      m.scale.setScalar(0.009 + 0.005 * Math.cos(i + t * 1.47))
    })
  }
  free() {
    this.root.removeFromParent()
    dispose(this.root)
  }
}
