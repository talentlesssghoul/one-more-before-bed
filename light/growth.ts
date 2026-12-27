import * as T from 'three'
import { mesh, group, tau, v } from '../clay'
import { rng } from '../flight'

type Sprig = { matrix: T.Matrix4; color: T.Color }
const leaves = ['#175353', '#328769', '#91bf6c', '#4ea279', '#a7c76a']
const peach = ['#b53a69', '#f87596', '#ffa7b1', '#ffd3bb', '#f57197']
const reef = ['#0e9792', '#19bdaf', '#43e6ba', '#2e9ca4', '#5deba9']

// Folded leaves and petals. One indexed buffer per stretch of the road,
// so passing a tree drops the entire crown out of the draw list.
function blade(round: boolean) {
  const w = round ? 0.58 : 0.31
  const g = new T.BufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0,
        0,
        0,
        -w,
        0.49,
        0.072,
        0,
        0.51,
        0.191,
        w,
        0.49,
        0.072,
        -w * 0.68,
        0.87,
        0.016,
        0,
        1,
        round ? 0.118 : -0.11,
        w * 0.68,
        0.87,
        0.016,
      ],
      3,
    ),
  )
  g.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 4, 4, 2, 5, 5, 2, 6, 6, 2, 3])
  g.computeVertexNormals()
  return g
}
export class Garden {
  private groups = new Map<number, Sprig[]>()
  private random: () => number
  private guide = new T.Object3D()
  constructor(seed: number) {
    this.random = rng(seed)
  }
  private add(
    pos: T.Vector3,
    rotation: T.Euler,
    size: number,
    width: number,
    tint: string,
    gain: number,
    petal = false,
  ) {
    const id = Math.floor(-pos.z / 25) * 2 + (petal ? 1 : 0)
    if (!this.groups.has(id)) this.groups.set(id, [])
    const o = this.guide
    o.position.copy(pos)
    o.rotation.copy(rotation)
    o.scale.set(size * width, size, size)
    o.updateMatrix()
    this.groups.get(id)!.push({ matrix: o.matrix.clone(), color: new T.Color(tint).multiplyScalar(gain) })
  }
  canopy(obj: T.Object3D, type: 'bush' | 'tree' | 'garden' | 'kelp', amount: number) {
    const r = this.random
    const { position, scale } = obj
    const bloom = type === 'tree'
    const aquatic = type === 'kelp'
    const palette = bloom ? peach : aquatic ? reef : leaves
    for (let j = 0; j < amount; j++) {
      const y = r() * (bloom ? 1.97 : 1.43) - (bloom ? 0.97 : 0.43)
      const a = tau * r()
      const radial = Math.sqrt(1 - y * y)
      const x = Math.sin(a) * radial,
        z = Math.cos(a) * radial
      const pt = v(x, y, z)
        .multiply(scale)
        .multiplyScalar(0.957 + 0.064 * r())
        .add(position)
      const size =
        (bloom ? 0.163 : type === 'garden' ? 0.293 : aquatic ? 0.54 : 0.317) * (0.73 + 0.81 * r())
      const c = palette[Math.floor(r() * palette.length)]
      this.add(
        pt,
        new T.Euler(0.34 + 0.39 * r(), a, (r() - 0.5) * 1.52, 'YXZ'),
        size,
        0.86 + r() * 0.35,
        c,
        (0.68 + 0.65 * r()) * (0.78 + 0.273 * y),
        bloom,
      )
      if (bloom && j % 5 === 0) this.flower(pt, size * 0.69, '#ffb2b9')
      else if (type === 'bush' && j % 15 === 0)
        this.flower(pt, size * 0.54, r() > 0.5 ? '#fff3b5' : '#ff847b')
    }
  }
  flower(p: T.Vector3, size: number, c: string) {
    const start = this.random() * tau
    for (let k = 0; k < 5; k++)
      this.add(
        p,
        new T.Euler(-0.23, 0.147, start + (tau * k) / 5, 'ZYX'),
        size,
        1,
        c,
        0.92 + k * 0.096,
        true,
      )
    this.add(p, new T.Euler(0, 0, -start), size * 0.46, 1.9, '#ffc452', 1.51, true)
  }
  grass(pos: T.Vector3, amount: number, multiplier = 1, underwater = false, c?: string) {
    const r = this.random,
      palette = underwater ? reef : leaves
    for (let j = 0; j < amount; j++) {
      const size = multiplier * (0.29 + 0.82 * r())
      const pt = v(r() - 0.5, 0.18 * r(), r() - 0.5)
        .multiplyScalar(multiplier * 0.91)
        .add(pos)
      this.add(
        pt,
        new T.Euler(r() * 0.56, tau * r(), 0.713 * (r() - 0.5), 'YXZ'),
        size,
        0.34 + r() * 0.37,
        c ?? palette[Math.floor(r() * palette.length)],
        0.66 + 0.64 * r(),
      )
    }
  }
  build(p: T.Object3D, water = false) {
    const leaf = blade(false),
      petal = blade(true)
    const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.849 })
    const breeze = { value: 0 }
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = breeze
      shader.vertexShader =
        'uniform float breeze;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        float k=instanceMatrix[3].x*.89+instanceMatrix[3].z*.74+breeze;
        transformed.x+=sin(k)*position.y*position.y*.173;
        transformed.z+=cos(k*.747)*position.y*.108;
      `,
        )
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        outgoingLight+=diffuseColor.rgb*.16;
        #include <opaque_fragment>
      `,
      )
    }
    for (const [i, list] of this.groups) {
      const patch = new T.InstancedMesh(i % 2 === 0 ? leaf : petal, mat, list.length)
      for (const [k, obj] of list.entries()) {
        patch.setMatrixAt(k, obj.matrix)
        patch.setColorAt(k, obj.color)
      }
      patch.computeBoundingSphere()
      patch.receiveShadow = true
      p.add(patch)
    }
    this.groups.clear()
    return (t: number) => {
      breeze.value = t * (water ? 1.17 : 1.69)
    }
  }
}

// Small schools of jellyfish sail outside the steering corridor. Bend the
// translucent bells and all the tentacles in one continuous current.
export function lanterns(p: T.Object3D) {
  const r = rng(611306)
  const cloud = group(p)
  const u = { value: 0 }
  const vert = `
    uniform float time;
    varying float h;
    varying float align;
    varying float fade;
    void main(){
      vec3 q=position;
      float a=time*1.75+modelMatrix[3].z*.837;
      q.y+=.047*sin(3.1*a+q.y*1.75);
      q.xz*=1.+.071*sin(3.1*a);
      q.x+=max(0.,-q.y)*.19*sin(a+q.y*3.45);
      vec4 pos=modelViewMatrix*vec4(q,1.);
      h=q.y;
      fade=1.-smoothstep(12.,53.,-pos.z);
      align=abs(dot(normalize(normalMatrix*normal),normalize(-pos.xyz)));
      gl_Position=projectionMatrix*pos;
    }`
  const veil = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time: u },
    vertexShader: vert,
    fragmentShader: `
      varying float h;
      varying float align;
      varying float fade;
      void main(){
        float rim=pow(1.-align,1.531);
        float edge=1.-smoothstep(.022,.086,abs(h+.02));
        vec3 c=mix(vec3(.152,.581,.858),vec3(.517,1.31,1.22),smoothstep(-.04,.38,h));
        c+=vec3(.977,.331,.791)*edge;
        gl_FragColor=vec4(c,fade*min(1.,.18+rim*.82+edge*.62));
      }`,
  })
  const bell = new T.SphereGeometry(0.56, 20, 13, 0, tau, 0, Math.PI * 0.562)
  const hanging = new T.BufferGeometry(),
    pos: number[] = [],
    norm: number[] = [],
    indices: number[] = []
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9
    const len = 0.72 + 0.88 * r()
    for (let k = 0; k <= 16; k++) {
      const s = k / 16
      const radial = 0.346 + 0.087 * Math.cos(a + s * 6)
      const x = Math.sin(a) * radial + 0.086 * Math.sin(s * 9 + a)
      const y = -s * len
      const z = Math.cos(a) * radial
      const w = 0.027 * (1 - 0.85 * s)
      const j = pos.length / 3
      pos.push(x - w, y, z, x + w, y, z)
      norm.push(0.98, 0, 0.16, 0.98, 0, 0.16)
      if (k < 16) indices.push(j, j + 2, j + 1, j + 2, j + 3, j + 1)
    }
  }
  hanging.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  hanging.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
  hanging.setIndex(indices)
  const bodies: T.Group[] = []
  for (let i = 0; i < 17; i++) {
    const s = i % 2 ? 1 : -1
    const b = group(cloud, s * (4.1 + 1.9 * r()), 0, -i * 8 - 5)
    b.scale.setScalar(0.434 + 0.762 * r())
    mesh(b, bell, veil).scale.y = 0.871
    mesh(b, hanging, veil)
    bodies.push(b)
  }
  return (t: number, d: number) => {
    u.value = t
    for (const [i, b] of bodies.entries()) {
      const dist = -b.position.z - d
      b.visible = dist > -6 && dist < 52
      if (b.visible)
        b.position.y = 1.66 + 1.871 * Math.sin(i * 21.1 + t * 0.56) + 0.193 * Math.cos(t * 2.69 + i)
    }
  }
}
