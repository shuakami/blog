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
  float edge = smoothstep(.15,.54,abs(uv.x-.5));
  float breeze = sin(uv.y*7. + t*.66) + .6*sin(uv.x*11.-t*.95);
  vec2 drift = vec2(.011*breeze,.013*sin(t*.62));
  float first = textureLod(shadeMap,uv + drift,2.7).a;
  float second = textureLod(shadeMap,uv*vec2(-1.,1.)+vec2(1.,0.) - drift*.65,4.2).a;
  float shade = .64*first + .36*second;
  float sprig = exp(-length(vec2(1.-uv.x,uv.y)*vec2(3.3,2.7)));
  float dapple = (shade*edge + .46*sprig) * mix(.86,.47,autumn);
  // Let a little more sky through directly behind the sidebar.
  dapple *= 1. - .49*(1.-smoothstep(.08,.19,uv.x))*(1.-smoothstep(.33,.58,uv.y));
  float mask = mix(.49,1.,smoothstep(430.,1050.,size.x));
  vec3 sun = mix(vec3(.99,1.,.96),vec3(1.,.966,.87),autumn);
  vec3 moss = mix(vec3(.69,.86,.613),vec3(.92,.758,.57),autumn);
  vec3 ink = mix(vec3(.0863,.0863,.098),mix(vec3(.099,.196,.124),vec3(.218,.127,.083),autumn),dapple);
  vec3 paper = mix(vec3(.9882),sun,(.06+.245*edge)*mask);
  paper = mix(paper,moss,dapple*mask);
  color = vec4(mix(paper,ink,night),1.);
}`;

const stems = `#version 300 es
${uniforms}
layout(location=0) in vec4 anchor;
layout(location=1) in vec4 details;
uniform float autumn, shadow;
out vec2 uv;
out vec3 pos;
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
  float tilt=.28*sin(seed) + .24*sway;
  float pitch=.34*cos(seed*.4);
  vec2 origin;
  opacity=1.;
  vec2 local=uv-vec2(.5,502./512.);
  if(kind < 1.5) {
    float scale = mix(clamp(size.x/1420.,.69,1.2),.30,small);
    origin = vec2(size.x+small*22.,small*90.) + anchor.xy*scale;
    opacity=home;
    s *= scale;
    if(kind<.5) {
      local = vec2((uv.x-.5)*details.y*2.,uv.y-1.);
      tilt=0.; pitch=0.;
    } else {
      a+=.11*sway+.04*sin(t*1.4+anchor.y*.024);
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
      tilt = .13+.39*sin(.78*t-1.)+.56*sin(t*.42-2.);
      pitch = .34*cos(t*.85);
      a = -.27+.55*sin(.42*t)+t*.091;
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
    if(hero>.5) opacity*=(1.-smoothstep(39.,42.5,t))*mix(.12,1.,home);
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
  vec3 q = vec3(local,0.);
  if(kind>.5 && kind<2.5) {
    q.z = (.19+.06*sway)*abs(local.x) + .25*local.x*local.x
        -.24*local.y*local.y + .16*sin(seed)*local.y*local.x;
    q.xz=rotate2(q.xz,tilt);
    q.yz=rotate2(q.yz,pitch);
  }
  q.xy=rotate2(q.xy,a);
  pos=q*s;
  vec2 point=origin+pos.xy;
  point+=shadow*vec2(-.43,1.)*(kind>1.5? s*.41:13.);
  gl_Position=vec4((point/size*2.-1.)*vec2(1.,-1.),0.,1.);
  pigment=vec4(seed,details.y,kind,blur);
}`;

const leaf = `#version 300 es
${uniforms}
uniform float autumn, shadow;
uniform sampler2D leafMap;
in vec2 uv;
in vec3 pos;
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
    alpha*=1.-smoothstep(.08,.5,abs(uv.x-.5));
    rgb=vec3(.343,.415,.13);
  } else if(kind>2.5) {
    rgb=mix(vec3(1.,.87,.39),vec3(.98,.57,.216),autumn);
    alpha*=1.-smoothstep(.035,.49,length(uv-.5));
  } else {
    vec4 texel=texture(leafMap,uv,blur + shadow*2.1);
    alpha*=texel.a;
    vec3 m=texel.rgb/max(.01,texel.a);
    vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
    if(n.z<0.) n=-n;
    vec3 light=normalize(vec3(.61,-.56,.47));
    float diffuse=dot(n,light);
    float transmitted=max(0.,-diffuse);
    float fresnel=pow(1.-abs(n.z),3.);
    float gloss=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),17.);
    vec3 shoot=mix(vec3(.056,.396,.128),vec3(.705,.85,.153),tone);
    vec3 red=mix(vec3(.715,.104,.031),vec3(.98,.606,.041),tone*tone);
    vec3 base=mix(shoot,red,autumn);
    float fleck=m.b-.5;
    float mottling = sin(uv.x*18.+pigment.x)*cos(uv.y*28.-pigment.x);
    rgb=base*(.49+.73*m.r+.19*diffuse+.17*fleck+.043*mottling);
    rgb.g += autumn*max(0.,m.r-.45)*.32;
    rgb += vec3(.18,.051,.001)*autumn*smoothstep(.18,.45,abs(uv.x-.5));
    rgb+=vec3(1.,.79,.22)*(.17*transmitted+.13*fresnel+.23*m.g);
    rgb+=vec3(.16,.16,.115)*gloss;
    if(gl_FrontFacing) rgb=mix(rgb,vec3(.98,.95,.68),.16);
    if(kind<1.5 && pigment.x>18.) {
      // A bead follows the leaf surface. Reflect the sky in the upper
      // hemisphere and focus transmitted light on the opposite rim.
      vec2 bead=(uv-vec2(.43,.45+.125*sin(pigment.x*8.)))/.048;
      float r=length(bead);
      vec3 drop=normalize(vec3(bead,sqrt(max(0.,1.-r*r))));
      float spec=pow(max(0.,dot(drop,normalize(vec3(.37,-.41,1.)))),34.);
      vec3 glass=rgb*(.75+.42*bead.y)+vec3(.78,.89,1.)*(spec+.17*pow(min(1.,r),5.));
      rgb=mix(rgb,glass,1.-smoothstep(.8,1.05,r));
    }
    if(m.r<.21) rgb=mix(vec3(.38,.47,.055),vec3(.56,.153,.024),autumn);
  }
  rgb*=mix(vec3(1.),vec3(.665,.686,.694),night);
  if(shadow>.5) {
    alpha*=kind<.5?.035:(kind>2.5?0.:.048);
    rgb=mix(vec3(.18,.30,.045),vec3(.52,.18,.045),autumn)*(1.-night);
  }
  color=vec4(rgb*alpha,alpha);
}`;

function layout(autumn: boolean) {
  const rng = randomStream(317);
  const data: number[] = [];
  const leaves: number[] = [];
  if (!autumn) {
    // Stems and blades share the same points on each quadratic arc.
    function twig(
      x: number,
      y: number,
      cx: number,
      cy: number,
      endX: number,
      endY: number,
      count: number,
      length: number,
    ) {
      let lastX = x,
        lastY = y;
      for (let i = 1; i <= count; i++) {
        const u = i / count,
          v = 1 - u;
        const px = x * v * v + 2 * cx * u * v + endX * u * u;
        const py = y * v * v + 2 * cy * u * v + endY * u * u;
        const d = Math.hypot(px - lastX, py - lastY);
        const angle = Math.atan2(px - lastX, lastY - py);
        data.push(lastX, lastY, d + 0.7, angle, 0, (1.9 - u) / d, 0, 0);
        const side = i % 2 ? 1 : -1;
        const size = length * (0.76 + 0.47 * rng()) * (1.06 - 0.26 * u);
        leaves.push(
          px,
          py,
          size,
          angle + side * (i === count ? 0.16 : 0.52 + rng() * 0.68),
          rng() * 24,
          0.18 + 0.66 * rng(),
          1,
          0,
        );
        lastX = px;
        lastY = py;
      }
    }
    twig(14, 2, -82, 13, -168, 139, 8, 99);
    twig(-18, -29, -136, 16, -266, 26, 8, 64);
    twig(24, 7, -88, 110, -26, 240, 11, 75);
    twig(-3, 7, -112, 42, -95, 123, 6, 54);
    data.push(...leaves);
  }
  for (let i = 0; i < (autumn ? 11 : 8); i++) {
    const x = 0.026 + rng() * 0.178;
    const size = autumn ? 19 + rng() ** 2 * 43 : 13 + rng() * 32;
    data.push(i % 2 ? x : 1 - x, rng(), size, rng() * 6, rng() * 51, rng(), 2, i % 6 === 0 ? 2.1 : 0.05);
  }
  if (autumn) data.push(0.87, 0.19, 135, -1.54, 3.63, 0.19, 2, 0);
  for (let i = 0; i < 85; i++) {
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
    sunlight = shade.location('autumn'),
    shadow = blades.location('shadow');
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
      for (const level of [1, 0]) {
        gl.uniform1f(shadow, level);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 384, instances.length / 8);
      }
    },
    dispose,
  };
}

const spring = (gl: WebGL2RenderingContext) => createGrove(gl, false);
const autumnScene = (gl: WebGL2RenderingContext) => createGrove(gl, true);
export default function Grove({ autumn }: { autumn: boolean }) {
  return <Scene create={autumn ? autumnScene : spring} />;
}
