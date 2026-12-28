'use client';

// High summer, looking up through clear water. The sun is just above
// the right edge. Surface ripples split the light into shafts that spread
// toward the viewer and dissolve into the page. There is no visible floor.
import Scene from './Scene';
import { pass, screen, uniforms, type Frame } from './gl';

// Integrate the shafts by angle and depth, where radiance varies slowly
// along a beam. Reuse this small field across all screen resolutions.
const surface = `#version 300 es
${uniforms}
in vec2 uv;
out vec4 color;
float wave(float x,float z,float time){
  return .49*sin(11.4*x+time*.51+z)+.32*sin(21.6*x-time*.63+z*2.7)
       + .18*sin(39.*x+time*.47-1.4*z)+.09*cos(71.8*x+time*.81+z)
       + .08*sin(127.*x-time*.87+3.2*z)+.046*cos(227.*x+time*.68-z);
}
float intensity(float x,float z){
  float w=wave(x,z,t);
  vec2 normal=normalize(vec2(-.106*w,1.));
  vec2 sun=normalize(vec2(-.83,-1.));
  vec2 direction=refract(sun,normal,1./1.333);
  vec2 resting=refract(sun,vec2(0.,1.),1./1.333);
  float a=x+.72*(direction.x-resting.x);
  // Uneven aperture, fine highlights and penumbra at the waterline.
  float gate=exp(-7.4*a*a);
  float broad=.52+.36*sin(18.*a+1.4*w)+.15*cos(38.*a+z);
  float fine=.45+.29*sin(103.*a+z*2.+w)+.21*cos(211.*a-2.*z);
  return gate*(.09+max(0.,broad)*(.12+.885*fine));
}
void main(){
  float axis=(uv.x-.5)*2.6;
  float y=1.16-uv.y;
  // Integrate light scattered toward the eye at successive depths.
  // Farther slices are fainter and shifted by the viewing parallax.
  float radiance=0.;
  float norm=0.;
  for(int i=0;i<12;i++){
    float z=(float(i)+.5)/12.;
    float offset=(z-.5)*(.031+.064*y);
    float scatter=exp(-z*(.79+1.6*y));
    radiance+=intensity(axis+offset,1.-z)*scatter;
    norm+=scatter;
  }
  color=vec4(radiance/norm,0.,0.,1.);
}`;

const shafts = `#version 300 es
${uniforms}
uniform sampler2D aperture;
in vec2 uv;
out vec4 color;
void main(){
  vec2 p=(uv-vec2(.87,-.16))*vec2(size.x/size.y,1.);
  float aspect=clamp(size.x/size.y,.45,1.65);
  float incline=.57*aspect;
  float y=p.y;
  float span=.38+1.13*y;
  float axis=(p.x+incline*(y-.12))/span;
  float touchR=length(uv*size-touch.xy);
  float phase=touchR-145.*touch.z;
  axis+=.018*sin(phase*.07)*exp(-phase*phase*.00022-1.45*touch.z);
  float beam=texture(aperture,vec2(.5+axis/2.6,uv.y)).r;
  float distanceToSun=length(p);
  float haze=exp(-1.68*distanceToSun);
  float veil=exp(-2.45*axis*axis-1.55*y);
  float glow=exp(-dot(p,p)*8.8);
  float light=beam*exp(-2.1*y);
  vec3 paper=mix(vec3(.9882),vec3(.0863,.0863,.098),night);
  // Keep the shafts quieter underneath the central reading column.
  float margin=smoothstep(.14,.45,abs(uv.x-.5));
  float contrast=mix(.52,1.,margin)*mix(.68,1.,smoothstep(420.,970.,size.x));
  vec3 rgb=paper+vec3(.04,.068,.081)*(.72*haze+.69*veil)
                  +vec3(.63,.728,.739)*(light*1.34+.086*glow)*contrast;
  // Compress highlights on white paper without clipping the fine rays.
  vec3 diffuse=vec3(.19,.164,.133)*(.76*haze+.82*veil)*(.52+.48*contrast);
  vec3 daylight=paper-diffuse*exp(-beam*4.45-.80*glow)+.012*glow;
  // A few suspended specks glint only when a shaft passes through them.
  vec2 cell=(uv*size+vec2(4.*sin(t*.49+uv.y*7.),t*4.)) / 72.;
  vec2 id=floor(cell);
  vec2 seed=fract(sin(vec2(dot(id,vec2(71.17,3.19)),dot(id,vec2(23.5,57.3))))*712.51);
  vec2 d=(fract(cell)-(.12+.76*seed))*72.;
  float glint=exp(-dot(d,d)*mix(.18,1.4,seed.x))*light;
  color=vec4(mix(daylight,rgb,night)+glint*mix(.28,.51,night),1.);
}`;

function createPool(gl: WebGL2RenderingContext) {
  const water = pass(gl, screen, surface);
  const light = pass(gl, screen, shafts);
  const map = gl.createTexture();
  const target = gl.createFramebuffer();
  function dispose() {
    gl.deleteTexture(map);
    gl.deleteFramebuffer(target);
    light?.dispose();
    water?.dispose();
  }
  if (!water || !light || !map || !target) {
    dispose();
    return;
  }
  const width = 1024,
    height = 24;
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
  return {
    draw(frame: Frame) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, width, height);
      water.use(frame);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      light.use(frame);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}
export default function Pool() {
  return <Scene create={createPool} />;
}
