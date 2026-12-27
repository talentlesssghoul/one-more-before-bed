import * as T from 'three'
import { mesh, group, pack, box, lit, ell, tau, ring, metal, rod, star } from '../clay'
import { rng } from '../flight'
import { cloudField, weather } from './weather'

const vertex = `
varying vec3 xz;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  xz=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
function sheet(parent: T.Group, width: number, y: number, body: string) {
  const m = new T.ShaderMaterial({
    uniforms: { minute: { value: 0 }, field: { value: cloudField() } },
    vertexShader: vertex,
    fragmentShader:
      weather +
      `
      varying vec3 xz;
      void main(){
        vec2 q=xz.xz;
        float z=distance(cameraPosition,xz);
        vec3 v=normalize(xz-cameraPosition);
        ` +
      body +
      `
        gl_FragColor=vec4(c,1.);
      }`,
    side: T.DoubleSide,
  })
  const plane = mesh(parent, new T.PlaneGeometry(width, 201), m, 0, y, -74)
  plane.rotation.x = -Math.PI / 2
  return (time: number) => {
    m.uniforms.minute.value = time
  }
}

export function signalFloor(p: T.Group) {
  // Intersect reflected sight lines with the *same* rotating frames used
  // in the tunnel. Diffuse the further reflections in the polished tiles.
  const tick = sheet(
    p,
    14.45,
    -2.807,
    `
    vec3 r=reflect(v,vec3(0.,1.,0.));
    float noise=mist(q*vec2(11.,51.));
    float low=mist(q*vec2(1.9,8.4));
    r.x+=(noise-.5)*.012;
    r.y+=(low-.5)*.021;
    float first=max(0.,ceil((-q.y-5.)/3.));
    vec3 refl=vec3(0.);
    for(int i=0;i<8;i++){
      float id=first+float(i);
      float dt=(-3.*id-5.-q.y)/min(-.02,r.z);
      vec2 h=xz.xy+dt*r.xy-vec2(0.,1.49);
      float a=.63*sin(.32*id)+.038*id;
      vec2 j=mat2(cos(a),-sin(a),sin(a),cos(a))*h;
      float edge=max(abs(j.x),abs(j.y));
      float thickness=.136+.028*dt;
      float line=1.-smoothstep(.01,thickness,abs(edge-6.62));
      vec3 neon=mod(id+sign(abs(j.x)>abs(j.y)?j.x:j.y),3.)<.5?
        vec3(.098,.963,1.34):vec3(1.17,.041,.397);
      refl+=neon*line*max(0.,1.-dt/39.)*step(0.,dt);
    }
    vec2 tile=fract(q/vec2(1.23,1.5));
    vec3 c=vec3(.036,.009,.063)+vec3(.051,.022,.064)*(low+noise)*.46;
    c+=refl*(.23+.29*pow(1.-abs(v.y),2.));
    c*=.68+.32*smoothstep(.001,.04,min(tile.x,tile.y));
    c=mix(c,vec3(.063,.009,.074),smoothstep(8.,59.,z));
  `,
  )
  const r = rng(87468)
  const city = group(p)
  // Illuminated spines form a vanishing equalizer on the two walls.
  for (let j = 0; j < 192; j++) {
    const x = (j % 2 ? 1 : -1) * (7.43 + r() * 4.97),
      height = 1.13 + r() * 6.319,
      z = -0.791 * j
    box(city, '#200e32', x, height * 0.5 - 2.9, z, 0.82, height, 1.113)
    const col = lit(['#fb349d', '#7945ec', '#12d8f9', '#ff917e'][j % 4], 1.26)
    for (let i = 0; i < 7; i++) {
      const y = height - 3.1 - i * 0.154
      if (y < -2.76) break
      box(city, col, x, y, z + 0.56, 0.714, 0.033, 0.027)
    }
  }
  pack(city)
  return tick
}

export function sea(p: T.Group) {
  const water = `
    vec2 u=q*vec2(.43,.274);
    float t=minute*.32;
    vec2 warp=vec2(mist(u*1.74+t),mist(1.58*u-t));
    u+=(warp-.5)*.612;
    float a=mist(u+vec2(t,-t*.68));
    float b=mist(u*1.7+vec2(t,-t*.18));
    float n=mist(u*3.2-vec2(0.,t*.26));
    float line=1.-smoothstep(.006,.087,abs(a-.55*b-.18));
    float crossbeam=1.-smoothstep(.0,.16,abs(.61*b+.36*n-.51));
    float caustic=.5*line*line+.32*crossbeam*crossbeam;
    vec3 deep=vec3(.013,.084,.142);
  `
  const top = sheet(
    p,
    134,
    7.14,
    water +
      `
    float bright=pow(max(0.,dot(v,normalize(vec3(.381,.513,-.86)))),11.);
    vec3 c=mix(vec3(.007,.138,.189),vec3(.127,.767,.793),a*.68+b*.27);
    c+=vec3(.37,.89,.933)*(caustic+bright*n);
    c+=vec3(.548,.938,1.)*bright*.69;
    c=mix(c,deep,smoothstep(9.,66.,z));
  `,
  )
  const floor = sheet(
    p,
    94,
    -3.74,
    water +
      `
    float sand=.29*mist(q*vec2(1.36,9.))+.051*mist(q*23.);
    vec3 c=mix(vec3(.008,.095,.174),vec3(.047,.28,.316),b+sand);
    c+=vec3(.077,.391,.399)*caustic*.96;
    c*=.61+.39*smoothstep(-.14,.34,cos(.396*q.x+q.y*.37+minute*.51));
    c=mix(c,deep,smoothstep(3.,41.,z));
  `,
  )
  // Soft volume of backlit water. Each triangle strip has its own
  // falloff along the ray, never a hard-edged transparent cylinder.
  const shafts = group(p)
  const beam = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    vertexShader: `varying vec2 p;varying float range;
      void main(){p=uv;vec4 q=modelViewMatrix*vec4(position,1.);range=-q.z;gl_Position=projectionMatrix*q;}`,
    fragmentShader: `varying vec2 p;varying float range;
      void main(){
        float a=abs(p.x-.5)*2.;
        float v=pow(max(.0,1.-a),2.15)*p.y*smoothstep(1.,7.,range)*(1.-smoothstep(19.,59.,range));
        gl_FragColor=vec4(.187,.821,.883,.318*v);
      }`,
  })
  const r = rng(367)
  const rays: T.Mesh[] = []
  for (let i = 0; i < 58; i++) {
    const a = mesh(
      shafts,
      new T.PlaneGeometry(1, 1),
      beam,
      (i % 2 ? -1 : 1) * (2.41 + r() * 7),
      0.65,
      -i * 2.56,
    )
    a.rotation.z = -0.46
    a.scale.set(0.592 + r() * 5.63, 14.49, 1)
    rays.push(a)
  }
  return (t: number, d: number) => {
    top(t)
    floor(t)
    for (const [i, obj] of rays.entries()) {
      obj.visible = i * 2.56 > d - 1.9 && i * 2.56 < d + 62
      if (obj.visible) obj.rotation.z = -0.424 + 0.072 * Math.sin(t * 0.368 + i)
    }
  }
}

export function silk(p: T.Group) {
  return sheet(
    p,
    8.95,
    -2.968,
    `
    // Folded gingham runner, scalloped cream edge and tiny crossed threads.
    vec2 t=abs(q/1.52+vec2(.5,-.5));
    float x=abs(fract(t.x*.5)-.5);
    float y=abs(fract(t.y*.5)-.5);
    float i=smoothstep(.24,.255,x);
    float j=smoothstep(.249,.26,y);
    float k=.389*i+.44*j+.12*(i*j);
    vec3 c=mix(vec3(1.,.57,.36),vec3(.521,.049,.082),k);
    float weave=sin(q.x*187.)*sin(q.y*195.);
    c*=1.+.061*weave*(1.-smoothstep(6.,15.,z));
    c+=vec3(.14,.073,.072)*(1.-smoothstep(.003,.014,abs(x-.349)));
    float loop=length(vec2(abs(q.x)-3.53,mod(q.y,.458)-.229));
    c+=vec3(.577,.32,.262)*(1.-smoothstep(.023,.039,abs(loop-.211)));
    c+=vec3(.455,.323,.288)*step(.73,fract(q.y*2.42))*step(abs(abs(q.x)-3.195),.019);
    c*=.73+.28*mist(q*.42);
    c=mix(c,vec3(.438,.059,.092),smoothstep(5.,47.,z));
  `,
  )
}

export function boulevard(horizon: T.Group, track: T.Group, car: T.Group) {
  const r = rng(53740)
  for (let pass = 0; pass < 3; pass++) {
    const shade = ['#b36176', '#884664', '#582c51'][pass]
    for (let k = 0; k < 48; k++) {
      const x = (k - 24) * 2.97
      const y =
        -8.56 +
        5.37 * r() +
        Math.sin(k * 0.65) * 2.1 +
        pass * -1.42 +
        Math.min(1, Math.abs(x) * 0.039) * 4.56
      const z = -63 + pass * 12 + 3 * r()
      box(horizon, shade, x, y - 7.36, z, 3.231, 14.72, 3.26)
      box(horizon, shade, x + 0.42, y + 0.495, z, 1.26, 1.06, 1.57)
      if (k % 4 === 0) {
        rod(horizon, shade, 0.035, [x, y, z], [x, y + 4.23, z])
        ell(horizon, lit('#ff9766', 3.434), x, y + 4.23, z, 0.083, 0.097, 0.083, 6)
      }
      for (let j = 0; j < 16; j++) {
        if (r() < 0.47) continue
        box(
          horizon,
          lit(j % 2 ? '#ff9c6a' : '#ffd597', 1.55),
          x - 1.117 + (j % 4) * 0.719,
          y - 0.55 - Math.floor(j / 4) * 0.807,
          z + 1.641,
          0.35,
          0.233,
          0.028,
        )
      }
    }
  }
  for (const s of [-1, 1]) {
    // Raised safety rail, its fasteners and an actual second pair of rails.
    const x = s > 0 ? 8.131 : -5.42
    for (let k = 0; k < 3; k++)
      box(track, k === 2 ? metal('#f2a060') : '#733349', x, -2.79 + k * 0.42, -70, 0.099, 0.089, 157)
    box(track, '#261b37', 6.36 + s * 0.87, -2.83, -70, 0.131, 0.444, 151)
    box(track, metal('#ffc882'), 6.36 + s * 0.87, -2.605, -70, 0.13, 0.057, 151)
    for (let j = 0; j < 86; j++) {
      const z = 2 - j * 1.752
      box(track, '#79384e', x, -2.368, z, 0.112, 1.513, 0.139)
      if (j % 3 === 0) box(track, lit('#ffcb75', 1.81), x, -1.585, z, 0.116, 0.042, 0.143)
      for (let k = 0; k < 2; k++)
        box(track, metal('#b97760'), s * 1.634, -2.88, z + k * 0.86, 0.168, 0.077, 0.16)
    }
    ring(car, metal('#c36945'), s * 0.745, -0.67, 4.089, 0.205, 0.036, 28)
    box(car, '#662939', s * 0.586, 0.42, 4.088, 0.918, 0.048, 0.022)
    box(car, '#692c3f', s * 0.927, 0.509, 4.095, 0.033, 1.164, 0.028)
    box(car, '#f6a472', s * 1.17, -0.311, 4.036, 0.081, 1.6, 0.067)
    box(car, '#bd6b5b', s * 1.343, 1.229, 0, 0.081, 0.065, 7.65)
    for (let i = 0; i < 7; i++) box(car, '#562238', s * 0.496, -1.205 - i * 0.043, 4.043, 0.67, 0.02, 0.053)
    for (let i = 0; i < 4; i++) {
      const z = -2.84 + i * 1.83
      ell(car, '#2e1a36', s, -1.861, z, 0.223, 0.437, 0.437, 11)
      ring(car, metal('#ffa551'), s * 1.239, -1.866, z, 0.233, 0.029, 14).rotation.y = 1.571
    }
  }
  box(car, '#472341', 0, 1.395, 4.07, 1.46, 0.42, 0.066, 0.034)
  box(car, '#46213b', 0, -0.677, 4.091, 0.692, 0.458, 0.061, 0.066)
  star(car, lit('#ffcc7c', 2.84), 0, -0.677, 4.163, 0.175, 5)
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5
    star(
      car,
      lit('#ffe4af', 2.77),
      0.208 * (i - 2),
      1.385 + 0.018 * Math.sin(a),
      4.13,
      i === 2 ? 0.157 : 0.067,
    )
  }
  for (let j = 0; j < 3; j++) box(car, '#6b4558', 0, 1.857, j * 2.27 - 2.27, 1.47, 0.269, 1.51, 0.123)
}
