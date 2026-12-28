'use client';

// Late March under a canopy of young green leaves, or a last shaft of
// October sun. The spring shoots share their nodes with the leaf stems.
// Maple leaves cup across the midrib and pitch as they spiral away.
import { canopy, leafMaterial, randomStream } from './botany';
import { pass, screen, uniforms, type Frame } from './gl';
import Scene from './Scene';

const garden = `#version 300 es
${uniforms}
uniform sampler2D shadeMap;
uniform float autumn;
in vec2 uv;
out vec4 color;
void main() {
  vec2 flow=vec2(.012*sin(uv.y*6.+t*.57),.01*cos(t*.7+uv.x*9.));
  float closeShade=textureLod(shadeMap,uv+flow,2.45).a;
  float farShade=textureLod(shadeMap,uv*vec2(.78,.81)+vec2(.18,.065)-flow*.7,4.8).a;
  float mask=mix(.52,1.,smoothstep(430.,1050.,size.x));
  float canopy=(.53*closeShade+.47*farShade)*smoothstep(.53,.98,uv.x);
  float sky=exp(-length(vec2(1.-uv.x,uv.y)*vec2(3.2,2.6)));
  float shade=mask*(.51*canopy+.27*sky)*mix(1.,.62,autumn);
  vec3 moss=mix(vec3(.67,.824,.51),vec3(.923,.729,.493),autumn);
  vec3 paper=mix(vec3(.9882),moss,shade);
  vec3 ink=mix(vec3(.0863,.0863,.098),mix(vec3(.15,.224,.124),vec3(.255,.151,.095),autumn),shade);
  color=vec4(mix(paper,ink,night),1.);
}`;

const stems = `#version 300 es
${uniforms}
layout(location=0) in vec4 anchor;
layout(location=1) in vec4 details;
out vec2 uv;
out vec3 normal,tangent;
flat out vec4 pigment;
flat out float opacity;

vec2 rotate2(vec2 p,float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a))*p;
}
void main() {
  // Pollen and the twig segments need just a single quad.
  float divisions = details.z<.5 || details.z>2.5 ? 1. : 8.;
  if (gl_VertexID>=6 && divisions==1.) {
    gl_Position=vec4(3.,0.,0.,1.);
    return;
  }
  int cell = gl_VertexID/6;
  int k = gl_VertexID%6;
  vec2 corner = vec2(k==1 || k==2 || k==4, k==2 || k==4 || k==5);
  uv = (vec2(cell%8,cell/8)+corner)/divisions;
  float seed=details.x, kind=details.z, blur=details.w;
  float small=1.-step(961.,size.x);
  float a=anchor.w;
  float s=anchor.z;
  float sway=sin(t*1.2+seed)*.64 + .41*sin(t*2.13+seed*.47);
  float tilt=.97*sin(seed) + .21*sway;
  float pitch=.26*cos(seed*.4);
  vec2 origin;
  opacity=1.;
  vec2 local=uv-vec2(.5,502./512.);
  if(kind < 1.5) {
    float scale = mix(clamp(size.x/1420.,.69,1.2),.30,small);
    origin = vec2(size.x+small*22.,small*90.) + anchor.xy*scale;
    opacity=home;
    // Adjacent nodes follow the same gust. The displacement is zero
    // near the root and increases toward the unsupported shoot tips.
    float wind=sin(.76*t)+.38*sin(1.84*t);
    vec2 node=anchor.xy;
    if(kind<.5)node=mix(anchor.zw,anchor.xy,uv.y);
    origin+=(node-anchor.xy+vec2(2.6,3.4)*wind*length(node)/290.)*scale;
    s *= scale;
    if(kind<.5) {
      // Both segments sharing a node use the same tangent and width.
      a=mix(details.y,details.x,uv.y);
      s=scale*mix(2.75,1.33,smoothstep(30.,285.,length(node)));
      local=vec2((uv.x-.5)*2.*(1.+blur),0.);
      opacity/=1.+blur*1.45;
      tilt=0.; pitch=0.;
    } else {
      opacity*=1.-.14*blur;
      local.x*=.93+.21*cos(seed*2.1);
      local.x+=.13*sin(seed*3.6)*local.y*local.y;
      a+=.057*sway+.068*sin(t*1.4+anchor.y*.018);
    }
  } else {
    local = uv-.5;
    float hero = step(90.,anchor.z);
    float side = anchor.x < .5 ? -1. : 1.;
    float lap = fract(anchor.y + t*(.021 + .022*fract(seed*.63)));
    if(hero>.5) {
      // One slow descent. The small leaves pass first, then this last
      // maple turns once and clears the lower edge before the clock stops.
      lap = .222 + t*.016 + .232*smoothstep(35.,42.5,t);
    }
    float floatAngle = lap*12.57 + seed;
    float drop = lap*(size.y+200.) - 100.;
    float x = anchor.x*size.x + side*(sin(floatAngle)*47. + cos(t*.74+seed)*18.)*(1.-.61*small);
    origin=vec2(x,drop);
    a += .92*sin(floatAngle) + t*(.26+.17*sin(seed));
    pitch = .78*cos(floatAngle*1.4)+.31*sway;
    tilt = .35 + .94*sin(t*1.22+seed);
    if(hero>.5) {
      tilt = .18+.29*sin(.78*t-1.)+.24*sin(t*.42-2.);
      pitch = .21*cos(t*.85);
      a = -.94+.42*sin(.42*t)+t*.091;
      origin.x = mix(size.x*(.865+.033*sin(t*.44)+.018*cos(t*.62)),size.x-40.+sin(.67*t)*5.,small);
      origin.y = mix(drop,118.+sin(.57*t)*6.,small);
    }
    s *= 1.-.57*small;
    float quiet = smoothstep(.17,.37,abs(origin.x/size.x-.5));
    opacity *= mix(.05,1.,quiet);
    float heading = 1.-smoothstep(80.,140.,abs(origin.y-124.));
    float openSpace = heading * smoothstep(size.x-95.,size.x-38.,origin.x);
    opacity *= mix(1.,.12+.21*smoothstep(.41,.49,abs(origin.x/size.x-.5))+.45*openSpace,small);
    float nav = (1.-smoothstep(90.,190.,origin.x)) * (1.-smoothstep(330.,440.,origin.y));
    opacity *= 1.-.93*nav;
    opacity *= 1.-smoothstep(30.,38.,t)*(1.-hero);
    if(hero>.5) opacity*=(1.-smoothstep(39.,42.5,t))*mix(.12,1.,home)*(1.+.22*small);
    if(kind>2.5) {
      // A few drifting pollen grains in the pools of light.
      s = anchor.z;
      opacity = (.52+.34*sway)*(.19+.81*quiet)*(1.-smoothstep(30.,39.,t));
    }
  }
  vec2 fromTap = origin-touch.xy;
  float pulse = sin(touch.z*5.) * exp(-touch.z*2.-dot(fromTap,fromTap)/35500.);
  if(kind>.5) a+=pulse*.68;
  if(kind>1.5) origin+=fromTap*pulse*.5;
  vec3 q=vec3(local,0.);
  normal=vec3(0.,0.,1.);
  tangent=vec3(1.,0.,0.);
  if(kind>.5 && kind<2.5){
    // A rounded central rib, a curl at the tip and a slight twist. Keep
    // the petiole exactly at the origin as the leaf rolls in the breeze.
    float fold=.34+.08*sway;
    float twist=.51*sin(seed);
    float curl=.32+.20*cos(seed);
    float rib=sqrt(local.x*local.x+.0009);
    q.z=fold*(rib-.03)-curl*local.y*local.y+twist*local.x*local.y;
    float dzdx=fold*local.x/rib+twist*local.y;
    normal=vec3(-dzdx,2.*curl*local.y-twist*local.x,1.);
    tangent=vec3(1.,0.,dzdx);
    q.xz=rotate2(q.xz,tilt);
    q.yz=rotate2(q.yz,pitch);
    normal.xz=rotate2(normal.xz,tilt);
    normal.yz=rotate2(normal.yz,pitch);
    tangent.xz=rotate2(tangent.xz,tilt);
    tangent.yz=rotate2(tangent.yz,pitch);
  }
  normal.xy=rotate2(normal.xy,a);
  tangent.xy=rotate2(tangent.xy,a);
  vec2 point=origin+rotate2(q.xy,a)*s;
  gl_Position=vec4((point/size*2.-1.)*vec2(1.,-1.),0.,1.);
  pigment=vec4(seed,details.y,kind,blur);
}`;

const leaf = `#version 300 es
${uniforms}
uniform float autumn;
uniform sampler2D leafMap;
in vec2 uv;
in vec3 normal,tangent;
flat in vec4 pigment;
flat in float opacity;
out vec4 color;
void main() {
  float kind=pigment.z;
  float tone=pigment.y;
  float blur=pigment.w;
  float alpha=opacity;
  vec3 rgb;
  if(kind<.5) {
    alpha*=1.-smoothstep(.0,.5,abs(uv.x-.5));
    rgb=mix(vec3(.213,.248,.093),vec3(.56,.567,.19),uv.x);
  } else if(kind>2.5) {
    rgb=mix(vec3(1.,.87,.39),vec3(.98,.57,.216),autumn);
    alpha*=1.-smoothstep(.035,.49,length(uv-.5));
  } else {
    vec4 texel=texture(leafMap,uv,blur);
    alpha*=texel.a;
    vec3 m=texel.rgb/max(.01,texel.a);
    // Normal from the bent sheet, perturbed by the relief of the veins.
    // Screen y runs downwards here. Blend across tessellation edges by
    // using the continuous tangent frame interpolated from the vertices.
    vec3 n=normalize(normal);
    if(n.z<0.)n=-n;
    vec2 stepUV=vec2(1./512.,0.);
    vec2 slope=vec2(texture(leafMap,uv+stepUV.xy,blur).b-texture(leafMap,uv-stepUV.xy,blur).b,
                    texture(leafMap,uv+stepUV.yx,blur).b-texture(leafMap,uv-stepUV.yx,blur).b);
    n=normalize(n-.6*(slope.x*tangent+slope.y*cross(n,tangent)));
    vec3 l=normalize(vec3(.69,-.55,.44));
    float direct=dot(n,l);
    float back=clamp(.68-.6*direct,0.,1.);
    float specular=pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),26.);
    float sheen=pow(1.-abs(n.z),3.);
    float gold=clamp(.85*tone+.76*(m.r-.54),0.,1.);
    vec3 green=mix(vec3(.023,.265,.134),vec3(.713,.897,.245),gold);
    vec3 maple=mix(vec3(.582,.055,.042),vec3(.997,.533,.059),gold);
    vec3 base=mix(green,maple,autumn);
    float tissue=clamp(m.r+.28*m.g,0.,1.);
    vec3 transmission=mix(vec3(.70,.89,.105),vec3(1.,.34,.014),autumn);
    rgb=base*(.58+.53*tissue+.21*direct);
    rgb+=transmission*back*(.085+.21*tissue);
    rgb+=vec3(.49,.415,.205)*m.g*.69;
    rgb+=vec3(.85,.965,1.)*(.154*specular+.082*sheen);
    rgb*=.87+.25*m.b;
    // Back branches soften into the sunlit background.
    rgb=mix(rgb,vec3(.77,.865,.48),.09*blur*(1.-autumn));
    if(gl_FrontFacing)rgb=mix(rgb,vec3(.98,.95,.68),.11);
  }
  rgb*=mix(vec3(1.),vec3(.66,.694,.643),night);
  color=vec4(rgb*alpha,alpha);
}`;

function layout(autumn: boolean) {
  const rng = randomStream(317);
  const data: number[] = [];
  const leaves: number[] = [];
  if (!autumn) {
    // One tapering bough with hanging sprays. Each entry locates a node
    // on its arc, then sets blade length, angle, sun exposure and roll.
    function shoot(
      x: number,
      y: number,
      cx: number,
      cy: number,
      endX: number,
      endY: number,
      blur: number,
      nodes: number[][],
    ) {
      function point(u: number) {
        const v = 1 - u;
        return [x * v * v + 2 * cx * u * v + endX * u * u, y * v * v + 2 * cy * u * v + endY * u * u];
      }
      function angle(u: number) {
        return Math.atan2((cx - x) * (1 - u) + (endX - cx) * u, (y - cy) * (1 - u) + (cy - endY) * u);
      }
      const count = 20;
      for (let i = 1; i <= count; i++) {
        const [px, py] = point((i - 1) / count);
        const [nx, ny] = point(i / count);
        data.push(px, py, nx, ny, angle((i - 1) / count), angle(i / count), 0, blur);
      }
      for (const [u, length, angle, tone, roll] of nodes) {
        const [px, py] = point(u);
        leaves.push(px, py, length, angle, roll, tone, 1, blur);
      }
    }
    shoot(-67, -20, -150, 24, -282, 35, 2.25, [
      [0.23, 84, -2.3, 0.41, 5],
      [0.34, 118, -2.76, 0.28, 12],
      [0.42, 97, -1.65, 0.37, 16],
      [0.64, 104, -2.44, 0.69, 10],
      [0.69, 72, -1.25, 0.33, 2],
      [0.85, 99, -2.06, 0.84, 8],
      [1, 78, -1.56, 0.62, 13],
    ]);
    shoot(19, 23, -49, 63, -64, 169, 1.1, [
      [0.12, 108, -2.15, 0.27, 10],
      [0.26, 94, 2.88, 0.58, 15],
      [0.43, 128, -2.66, 0.68, 4],
      [0.61, 113, 2.78, 0.43, 7],
      [0.82, 91, -2.76, 0.32, 11],
      [1, 107, 3.03, 0.76, 14],
    ]);
    shoot(-12, -24, -144, 43, -184, 103, 0.05, [
      [0.16, 139, -2.46, 0.42, 2],
      [0.32, 93, -1.89, 0.72, 17],
      [0.39, 126, 3.01, 0.32, 5],
      [0.49, 104, -2.51, 0.86, 1],
      [0.67, 114, -2.01, 0.36, 8],
      [0.77, 141, -2.92, 0.63, 7],
      [0.93, 99, -2.06, 0.83, 15],
      [1, 133, -2.6, 0.53, 3],
    ]);
    data.push(...leaves);
  }
  for (let i = 0; i < (autumn ? 7 : 3); i++) {
    const x = 0.026 + rng() * 0.178;
    const size = autumn ? 36 + rng() ** 2 * 43 : 33 + rng() * 32;
    data.push(i % 2 ? x : 1 - x, rng(), size, rng() * 6, rng() * 51, rng(), 2, i % 3 === 0 ? 2.1 : 0.38);
  }
  if (autumn) data.push(0.87, 0.19, 162, -1.54, 3.63, 0.24, 2, 0);
  for (let i = 0; i < 35; i++) {
    data.push(rng(), rng(), 1.8 + rng() * 4.3, 0, rng() * 31, 0, 3, 0);
  }
  return new Float32Array(data);
}

function createGrove(gl: WebGL2RenderingContext, autumn: boolean) {
  const shade = pass(gl, screen, garden);
  const blades = pass(gl, stems, leaf);
  const texture = gl.createTexture(),
    mask = gl.createTexture(),
    buffer = gl.createBuffer();
  function dispose() {
    gl.deleteTexture(texture);
    gl.deleteTexture(mask);
    gl.deleteBuffer(buffer);
    shade?.dispose();
    blades?.dispose();
  }
  if (!shade || !blades || !texture || !mask || !buffer) {
    dispose();
    return;
  }
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  for (const [map, image] of [
    [mask, canopy()],
    [texture, leafMaterial(autumn)],
  ] as const) {
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  const instances = layout(autumn);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, instances, gl.STATIC_DRAW);
  for (const index of [0, 1]) {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, 4, gl.FLOAT, false, 32, index * 16);
    gl.vertexAttribDivisor(index, 1);
  }
  const season = blades.location('autumn'),
    sunlight = shade.location('autumn');
  return {
    draw(frame: Frame) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.BLEND);
      shade.use(frame);
      gl.uniform1f(sunlight, Number(autumn));
      gl.bindTexture(gl.TEXTURE_2D, mask);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      blades.use(frame);
      gl.uniform1f(season, Number(autumn));
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 384, instances.length / 8);
    },
    dispose,
  };
}

const spring = (gl: WebGL2RenderingContext) => createGrove(gl, false);
const autumnScene = (gl: WebGL2RenderingContext) => createGrove(gl, true);
export default function Grove({ autumn }: { autumn: boolean }) {
  return <Scene create={autumn ? autumnScene : spring} />;
}
