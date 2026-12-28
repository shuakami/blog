'use client';

// A quiet wall lit by morning sun through new foliage. In the evening
// the light slips through a tall window and a passing maple shadow
// crosses the warm pane. The text stays on the original paper.
import { canopy } from './botany';
import { pass, screen, uniforms, type Frame } from './gl';
import Scene from './Scene';

const garden = `#version 300 es
${uniforms}
uniform sampler2D shadeMap;
uniform float autumn;
in vec2 uv;
out vec4 color;

// Resolve a finite penumbra with four bilinear samples of the mask's
// mip chain. The second projection has a larger circle of confusion.
float shadowAt(vec2 p,vec2 tile,float lod){
  vec2 q=(tile+clamp(p,.04,.96))*.5;
  lod-=1.;
  vec2 d=vec2(.76,.31)*exp2(lod)/1024.;
  vec2 b=vec2(-d.y,d.x);
  float light=.25*(textureLod(shadeMap,q+d,lod).a+textureLod(shadeMap,q-d,lod).a
                  +textureLod(shadeMap,q+b,lod).a+textureLod(shadeMap,q-b,lod).a);
  return light*(1.-smoothstep(.78,.96,max(p.x,p.y)));
}
float leafShadow(vec2 p,float phase,float x){
  float u=fract(phase);
  float roll=3.*u+sin(10.*u)*.62;
  vec2 center=vec2(x+.066*sin(10.*u+phase),1.36*u-.18);
  vec2 q=p-center;
  q=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*q;
  q.x*=1.25+.52*sin(17.*u);
  q=q/.128+.5;
  if(min(q.x,q.y)<0. || max(q.x,q.y)>1.)return 0.;
  return shadowAt(q,vec2(0.,1.),5.25+.41*cos(12.*u));
}
void main(){
  float mobile=1.-smoothstep(500.,1030.,size.x);
  float aspect=size.x/size.y;
  vec2 p=vec2(uv.x,uv.y/max(.88,aspect));
  float dist=length(uv*size-touch.xy);
  float gust=.053*sin(touch.z*3.5)*exp(-1.7*touch.z-dist/460.);
  vec2 wind=vec2(.017*sin(.72*t+6.*p.y)+.007*cos(1.5*t+9.*p.x)+gust,
                 .008*sin(.91*t+6.*p.x)+.004*cos(t*1.93+p.y*11.));
  vec2 q=vec2(p.x*1.04,p.y*.96)+vec2(.134,.072);
  q.x+=.084*q.y;
  float near=shadowAt(q+wind,vec2(0.),2.03+.72*p.y+.23*sin(.41*t));
  float far=shadowAt(q*1.26+vec2(.059,.065)-wind*.66,vec2(1.,0.),4.04);
  float shade=1.-(1.-near*.91)*(1.-far*.55);
  float fade=1.-smoothstep(.084,.68,uv.x+.18*uv.y);
  float presence=mix(1.,.54,mobile);
  float nav=(1.-smoothstep(85.,200.,uv.x*size.x))*(1.-smoothstep(310.,470.,uv.y*size.y));
  presence*=1.-.20*nav;
  vec3 paper=mix(vec3(.9882),vec3(.0863,.0863,.098),night);
  vec3 rgb;
  if(autumn<.5){
    vec3 green=vec3(-.185,-.094,-.22);
    vec3 sun=vec3(.012,.012,-.023);
    float fresh=exp(-2.6*length(uv*vec2(1.4,1.)));
    vec3 bounced=vec3(.047,.148,.068)*fade*(1.-shade*.87);
    rgb=paper+presence*mix(green*shade*fade+sun*fresh,bounced,night);
  }else{
    // Project the frame at a low sun angle. Maple shadows receive only
    // the light passing through the window, never the ambient sky.
    vec2 windowUV=vec2(uv.x-.118*uv.y,uv.y+.83*uv.x);
    float glass=smoothstep(-.082,.01,windowUV.x)*(1.-smoothstep(.97,1.04,windowUV.y));
    float rail=smoothstep(.009,.049,abs(windowUV.y-.64));
    float post=smoothstep(.001,.025,abs(windowUV.x-.245));
    float pane=glass*rail*post;
    float fall=leafShadow(uv*vec2(aspect,1.),.31+.031*t,.143*aspect);
    float sun=pane*(1.-.78*shade)*(1.-.59*fall);
    float strength=(1.-smoothstep(.04,.68,uv.x+.055*uv.y))*presence;
    vec3 dusk=mix(vec3(-.088,-.135,-.185),vec3(.008,.004,.003),night);
    vec3 glow=mix(vec3(.131,.121,.069),vec3(.186,.109,.037),night);
    rgb=paper+strength*(dusk+glow*sun);
  }
  color=vec4(rgb,1.);
}`;

function createGrove(gl: WebGL2RenderingContext, autumn: boolean) {
  const shade = pass(gl, screen, garden);
  const mask = gl.createTexture();
  function dispose() {
    shade?.dispose();
    gl.deleteTexture(mask);
  }
  if (!shade || !mask) {
    dispose();
    return;
  }
  const image = canopy(autumn);
  gl.bindTexture(gl.TEXTURE_2D, mask);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  image.width = image.height = 0;
  const season = shade.location('autumn');
  return {
    draw(frame: Frame) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      shade.use(frame);
      gl.uniform1f(season, Number(autumn));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}

const spring = (gl: WebGL2RenderingContext) => createGrove(gl, false);
const autumnScene = (gl: WebGL2RenderingContext) => createGrove(gl, true);
export default function Grove({ autumn }: { autumn: boolean }) {
  return <Scene create={autumn ? autumnScene : spring} />;
}
