import * as T from 'three'
import { rng } from '../flight'
import { mesh, v, tau } from '../clay'

// Short tapered locks combed along a curved surface. Use the actual
// barycentric position, normal and tabby markings of the coat beneath it.
// Share geometry between the desk cat, the flying cat and the globe.
const hair = new Map<boolean, T.BufferGeometry>()
const furMaterial = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 })
furMaterial.userData.keep = true
furMaterial.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    float downy=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.75);
    outgoingLight+=downy*(diffuseColor.rgb*vec3(.515,.433,.367)+vec3(.062,.032,.026));
    #include <opaque_fragment>`,
  )
}

function locks(source: T.BufferGeometry, head: boolean) {
  const random = rng(head ? 1207 : 3489)
  const { position, color, normal } = source.attributes,
    index = source.index!
  const area: number[] = []
  const a = v(),
    b = v(),
    c = v()
  let sum = 0
  for (let k = 0; k < index.count; k += 3) {
    a.fromBufferAttribute(position, index.getX(k))
    b.fromBufferAttribute(position, index.getX(k + 1))
    c.fromBufferAttribute(position, index.getX(k + 2))
    sum += b.sub(a).cross(c.sub(a)).length()
    area.push(sum)
  }
  const total = head ? 15500 : 7350
  const vertices = new Float32Array(total * 9)
  const normals = new Float32Array(total * 9)
  const colours = new Float32Array(total * 9)
  const p = v(),
    n = v(),
    rgb = v(),
    flow = v(),
    side = v(),
    tip = v()
  for (let k = 0; k < total; k++) {
    const u = ((k + random()) / total) * sum
    let low = 0,
      high = area.length - 1
    while (low < high) {
      const m = (low + high) >> 1
      if (area[m] < u) low = m + 1
      else high = m
    }
    const f = Math.sqrt(random()),
      q = random()
    const weights = [1 - f, f * (1 - q), f * q]
    p.setScalar(0)
    n.setScalar(0)
    rgb.setScalar(0)
    for (let j = 0; j < 3; j++) {
      const i = index.getX(low * 3 + j),
        w = weights[j]
      p.addScaledVector(a.fromBufferAttribute(position, i), w)
      n.addScaledVector(a.fromBufferAttribute(normal, i), w)
      rgb.addScaledVector(a.fromBufferAttribute(color, i), w)
    }
    n.normalize()
    const mask = head && p.z > 0.369 && Math.abs(p.x) < 0.42
    const cheek = head && p.y < 0.08 && Math.abs(p.x) > 0.47
    const tuft = (cheek ? 1.14 : mask ? 0.35 : 1) * (0.52 + 0.66 * random())
    const length = (head ? 0.066 : 0.114) * tuft
    const width = (head ? 0.0062 : 0.012) * (0.4 + 0.74 * random()) * (mask ? 0.57 : 1)
    if (head) {
      flow.set(
        p.x * 1.39,
        (p.y > 0.01 ? 0.51 : -0.29) + 0.25 * Math.sin(11 * p.x) - 0.39 * Math.abs(p.x),
        -0.69,
      )
    } else flow.set(p.x * 0.31, -0.387, -0.91)
    flow.addScaledVector(n, -flow.dot(n)).normalize()
    side.crossVectors(flow, n).normalize()
    flow.addScaledVector(side, 0.39 * (random() - 0.5)).normalize()
    const lift = length * (0.123 + 0.172 * random())
    tip.copy(p).addScaledVector(n, lift).addScaledVector(flow, length)
    p.addScaledVector(n, -0.0012)
    const change = 0.873 + random() * 0.256
    for (let j = 0; j < 3; j++) {
      const offset = k * 9 + j * 3
      if (j === 2) tip.toArray(vertices, offset)
      else
        a.copy(p)
          .addScaledVector(side, j === 0 ? -width : width)
          .toArray(vertices, offset)
      a.copy(n)
        .addScaledVector(side, (random() - 0.5) * 0.139)
        .normalize()
        .toArray(normals, offset)
      a.copy(rgb)
        .multiplyScalar(change * (j === 2 ? 1.076 : 0.979))
        .toArray(colours, offset)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(vertices, 3))
  g.setAttribute('normal', new T.BufferAttribute(normals, 3))
  g.setAttribute('color', new T.BufferAttribute(colours, 3))
  g.userData.keep = true
  return g
}
export function fleece(surface: T.Mesh, head: boolean) {
  if (!hair.has(head)) hair.set(head, locks(surface.geometry, head))
  const hairs = mesh(surface, hair.get(head)!, furMaterial)
  hairs.userData.soft = true
}

// Fans of crimped ear hair follow the two rotating ear pivots.
export function tufts(parent: T.Group, s: number) {
  const random = rng(s > 0 ? 1282 : 4190)
  const positions: number[] = [],
    colors: number[] = [],
    normals: number[] = []
  const amber = new T.Color('#ffc5a3'),
    ivory = new T.Color('#fff6df'),
    tint = new T.Color()
  for (let i = 0; i < 244; i++) {
    const x = (random() - 0.5) * 0.279
    const y = -0.051 + 0.112 * random() + x * 0.25 * s
    const extent = (0.116 + 0.161 * random()) * (1 - (0.28 * Math.abs(x)) / 0.14)
    const w = 0.002 + 0.008 * random()
    positions.push(
      x - w,
      y,
      0.184,
      x + w,
      y,
      0.184,
      x + 0.034 * Math.sin(x * 61) + 0.042 * (random() - 0.5) - 0.23 * x,
      y + extent,
      0.241 + 0.047 * random(),
    )
    tint.copy(amber).lerp(ivory, random())
    for (let j = 0; j < 3; j++) {
      const gain = j === 2 ? 1.38 : 0.64
      colors.push(tint.r * gain, tint.g * gain, tint.b * gain)
      normals.push(x, 0.45, 0.91)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mesh(parent, g, furMaterial)
}

const irisShape = new T.SphereGeometry(1, 48, 32, 0, tau)
irisShape.userData.keep = true
// The outer globe is curved. Pupil and refraction follow the gaze while
// the bright rectangular reflection stays fixed in window space.
export function iris(parent: T.Group, side: number) {
  const material = new T.ShaderMaterial({
    uniforms: { move: { value: new T.Vector2() }, side: { value: side } },
    vertexShader: `
      varying vec3 unit;
      varying vec3 reflection;
      void main(){
        unit=position;
        vec4 p=modelViewMatrix*vec4(position,1.);
        reflection=reflect(normalize(p.xyz),normalize(normalMatrix*normal));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec3 unit;
      varying vec3 reflection;
      uniform vec2 move;
      uniform float side;
      float glow(vec2 p,vec2 scale){
        vec2 q=p/scale;
        return 1.-smoothstep(.77,1.03,length(q));
      }
      void main(){
        vec2 p=unit.xy;
        vec2 a=p+vec2(side*.048,-.063)-move;
        float r=length(a);
        float phi=atan(a.y,a.x);
        float spokes=.048*sin(phi*59.+sin(phi*17.)*.53+r*14.)+.037*cos(phi*31.+r*24.);
        float ray=pow(clamp(.49-.56*a.y,0.,1.),1.4);
        vec3 gold=mix(vec3(.168,.046,.013),vec3(1.09,.449,.086),ray);
        gold*=.62+.38*smoothstep(.63,.78,r)+spokes;
        vec3 pupil=mix(vec3(.006,.004,.016),vec3(.073,.027,.037),(1.-smoothstep(-.79,.47,p.y)));
        float size=length(a*vec2(1.064,.936));
        vec3 col=mix(pupil,gold,smoothstep(.703,.739,size));
        col=mix(col,vec3(.035,.011,.022),smoothstep(.855,.98,length(p)));
        col+=vec3(.087,.074,.15)*smoothstep(.02,.48,p.y)*(.91-.34*p.x);
        vec2 o=p-vec2(-.263,.39)+reflection.xy*.025;
        col+=vec3(1.84,1.77,1.65)*glow(o,vec2(.219,.174));
        col+=vec3(.53,.79,1.01)*glow(p-vec2(-.478,.116),vec2(.064,.062));
        col+=vec3(1.39,1.09,.57)*glow(p-vec2(.28,-.24),vec2(.073,.061));
        float light=length((p-vec2(.038,.08))*vec2(1.,.945));
        col+=vec3(.81,.478,.17)*(1.-smoothstep(.018,.058,abs(light-.771)))*
          (1.-smoothstep(-.74,-.38,p.y))*(1.-smoothstep(.14,.44,abs(p.x-.224)));
        gl_FragColor=vec4(col,1.);
      }`,
  })
  const eye = mesh(parent, irisShape, material, 0, 0.015, 0.026)
  eye.scale.set(0.145, 0.171, 0.075)
  return material.uniforms.move.value
}
