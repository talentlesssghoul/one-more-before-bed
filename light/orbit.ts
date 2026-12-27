import * as T from 'three'
import { group, mesh, ring, rod, pipe, star, type XYZ } from '../clay'
import { weather, cloudField } from './weather'

// Rotating bands and a luminous atmosphere on the large orrery planets.
// The sphere is constructed at its final local radius before instancing.
export function saturn(p: T.Group) {
  const material = new T.ShaderMaterial({
    uniforms: { field: { value: cloudField() }, minute: { value: 0 } },
    vertexShader: `
      varying vec3 axis;
      varying vec3 viewNormal;
      varying float range;
      void main(){
        vec4 local=vec4(position,1.);
        vec3 n=normal;
        #ifdef USE_INSTANCING
          local=instanceMatrix*local;
          n=mat3(instanceMatrix)*normal;
        #endif
        vec4 pos=modelViewMatrix*local;
        axis=normalize(position);
        viewNormal=normalize(normalMatrix*n);
        range=-pos.z;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:
      weather +
      `
      varying vec3 axis;
      varying vec3 viewNormal;
      varying float range;
      void main(){
        vec3 n=normalize(viewNormal),r=normalize(axis);
        vec2 st=vec2(atan(r.x,r.z),r.y-.29*r.x);
        float t=minute*.061;
        float wind=billows(st*vec2(1.25,4.)+vec2(t,2.));
        st.y+=.112*wind;
        float band=mist(vec2(wind*2.,st.y*23.3));
        float ribbons=.5+.5*sin(st.y*77.+2.*wind);
        vec3 col=mix(vec3(.125,.058,.379),vec3(.369,.257,.838),smoothstep(.18,.78,band));
        col+=vec3(.419,.107,.231)*pow(ribbons,2.7);
        col+=vec3(.452,.347,.389)*smoothstep(.64,.811,wind);
        float key=max(0.,dot(n,normalize(vec3(-.43,.714,.39))));
        float border=pow(1.-max(0.,n.z),2.3);
        col*=(.224+key*.984);
        col+=vec3(.245,.368,.96)*border;
        col=mix(col,vec3(.033,.017,.094),smoothstep(12.,66.,range));
        gl_FragColor=vec4(col,1.);
      }`,
  })
  mesh(p, new T.SphereGeometry(0.489, 52, 35), material)
  return (t: number) => {
    material.uniforms.minute.value = t
  }
}
export function margin(leaf: T.Group, j: number, s: number) {
  if ((j + (s === 1 ? 1 : 0)) % 3 !== 0) return
  const pen = j % 2 ? '#9a4770' : '#655089'
  const g = group(leaf, 0.37 * Math.sin(j * 5.71), 0.071, 0)
  g.rotation.set(-Math.PI / 2, 0, Math.sin(j * 4.2) * 0.27)
  if (j % 4 === 1) {
    // The little sketch in the notebook is the traveller himself.
    const line: XYZ[] = [
      [-0.49, 0.13, 0],
      [-0.49, 0.53, 0],
      [-0.2, 0.326, 0],
      [0.21, 0.34, 0],
      [0.52, 0.52, 0],
      [0.49, 0.16, 0],
      [0.49, -0.198, 0],
      [0.24, -0.388, 0],
      [-0.24, -0.372, 0],
      [-0.49, -0.198, 0],
      [-0.49, 0.13, 0],
    ]
    pipe(g, pen, 0.026, line, 37, 4)
    for (const x of [-1, 1]) {
      ring(g, pen, x * 0.219, 0.022, 0, 0.069, 0.019, 11)
      for (let i = 0; i < 2; i++)
        rod(g, pen, 0.013, [x * 0.38, -0.081, 0], [x * 0.689, -0.11 + 0.15 * i, 0], 4)
    }
    star(g, pen, 0, -0.107, 0.007, 0.094)
  } else if (j % 2 === 0) {
    ring(g, pen, 0, 0, 0, 0.421, 0.023, 21)
    const r = ring(g, pen, 0, 0, 0, 0.836, 0.023, 24)
    r.rotation.z = 0.34
    r.scale.y *= 0.257
    star(g, pen, 0.626, 0.47, 0, 0.129)
    star(g, pen, -0.821, -0.448, 0, 0.064)
  } else {
    const pts: XYZ[] = [
      [-1.13, -0.217, 0],
      [-0.59, 0.238, 0],
      [-0.05, 0.118, 0],
      [0.438, 0.346, 0],
      [0.731, -0.114, 0],
      [0.246, -0.219, 0],
    ]
    for (let i = 0; i < pts.length; i++) {
      star(g, pen, ...pts[i], 0.091 + (i % 2) * 0.05)
      if (i) rod(g, pen, 0.016, pts[i - 1], pts[i], 4)
    }
  }
}
