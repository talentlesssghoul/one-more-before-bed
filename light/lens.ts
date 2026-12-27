// The view transform is shared by the near contact pass and the far
// aperture. Work in linear light; the HUD is drawn afterwards on a second
// canvas and never passes through these filters.
import { beyond } from './seam'

export const finish = `
uniform sampler2D src;
uniform sampler2D blur;
uniform sampler2D air;
uniform sampler2D distanceMap;
uniform vec2 clipPlane;
uniform vec2 pixel;
uniform vec2 slope;
uniform vec3 focus;
uniform bool economy;
uniform float flare;
uniform float vignette;
uniform float exposure;
uniform float bloom;
uniform vec3 high;
uniform vec3 low;
uniform vec3 spark;
uniform float iris;
varying vec2 screenUV;
${beyond}

float depthAt(vec2 p) {
  return clipPlane.x/(clipPlane.y-texture2D(distanceMap,p).x);
}
vec3 eye(vec2 p,float d){
  return vec3((p*2.-1.)*slope*d,-d);
}

// Project a view-space spiral to the screen. Reject the far side of
// silhouettes and distant walls. The frame has no temporal noise.
float contacts(vec3 p,vec3 N,float radius){
  float occlusion=0.;
  vec2 a=vec2(.88,.475);
  const mat2 stepAngle=mat2(-.737369,.67549,-.67549,-.737369);
  vec2 size=.5*radius/(slope*max(1.,-p.z));
  for(int i=0;i<10;i++){
    vec2 uv=screenUV+a*size*(.128+float(i)*.085);
    vec3 v=eye(uv,depthAt(uv))-p;
    float t=dot(v,v);
    float test=dot(N,v)*inversesqrt(t+1.e-6)-.098;
    occlusion+=max(0.,test)*(1.-smoothstep(.03,1.5,t/(radius*radius)));
    a=stepAngle*a;
  }
  return clamp(1.-.195*occlusion,.52,1.);
}

// Small two-ring aperture, gathering only beyond the subject. A soft
// highlight bias keeps distant station lights round as they go out of focus.
vec3 distant(vec3 base,float coc){
  vec3 sum=base;
  float total=1.;
  vec2 direction=vec2(.94,.34202);
  const mat2 spin=mat2(-.737369,.67549,-.67549,-.737369);
  for(int i=0;i<12;i++){
    vec2 p=screenUV+direction*pixel*coc*sqrt((float(i)+1.)/12.);
    vec3 col=texture2D(src,p).rgb;
    float w=1.+min(1.,max(col.r,max(col.g,col.b)))*.8;
    w*=smoothstep(focus.x*.87,focus.x*1.04,depthAt(p));
    sum+=col*w;
    total+=w;
    direction=spin*direction;
  }
  return sum/total;
}
void main(){
  vec2 q=screenUV*2.-1.;
  vec3 base=texture2D(src,screenUV).rgb;
  float depth=depthAt(screenUV);
  vec3 p=eye(screenUV,depth);
  vec3 N=cross(dFdx(p),dFdy(p));
  N*=inversesqrt(max(dot(N,N),1.e-16));
  float coc=focus.y*smoothstep(0.,.62,max(0.,1.-focus.x/depth));
  if(!economy){
    if(coc>.42)base=mix(base,distant(base,coc),smoothstep(.42,1.06,coc));
    if(depth<focus.x*1.08){
      float ao=contacts(p,N,focus.z)*.92+.08;
      base*=mix(vec3(ao,ao,ao*.94+.06),vec3(1.),smoothstep(.79,1.08,depth/focus.x));
    }
  }
  vec3 glow=texture2D(blur,screenUV).rgb;
  vec3 wide=texture2D(air,screenUV).rgb;
  vec3 c=(base+(glow*.91+wide*vec3(.64,.59,.68))*bloom)*exposure;
  c*=max(.49,1.-dot(q,q)*vignette);
  float y=dot(c,vec3(.2126,.7152,.0722));
  c=max(vec3(0.),mix(vec3(y),c,1.052));
  vec3 l=max(c-.16,vec3(0.));
  c=min(c,vec3(.16))+.84*(1.-exp(-l*1.243));
  c=pow(c,vec3(1.079,1.079,1.047));
  // Dissolve finished colours. Mixing light before the curve turned both worlds grey.
  // The hole opens from the middle on the way out and clears from it on arrival.
  if(flare>0.){
    float aspect=pixel.y/pixel.x;
    float r=min(1.,length(q)*.74);
    float cover=smoothstep(0.,1.,flare*1.75-.75*(iris>0.?r:1.-r));
    c=mix(c,beyond(q,aspect,high,low,spark),cover);
  }
  // One third of a display level of static dither in large sky gradients.
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor.rgb+=(dither-.5)*.0031;
}`
