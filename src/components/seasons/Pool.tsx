'use client';

// Noon, looking obliquely down at a limestone pool floor. A single patch
// of sunlight enters from the upper right. Refraction concentrates the
// light in moving folds, leaving the rest of the page in open shade.
import Scene from './Scene';
import { pass, screen, uniforms, type Frame } from './gl';

// Each wave contributes height and its exact partial derivatives. Longer
// swells move faster than the short wind ripples riding on them.
const rays = `#version 300 es
${uniforms}
uniform vec2 grid;
out vec2 source;

vec3 wave(vec2 p,vec2 k,float amplitude,float phase){
  float a=dot(p,k)-5.8*sqrt(length(k))*t+phase;
  return amplitude*vec3(k*cos(a),sin(a));
}
vec3 surface(vec2 p){
  return wave(p,vec2(-.022,.019),4.2,.3)
       + wave(p,vec2(.012,.037),2.5,2.6)
       + wave(p,vec2(-.035,-.015),2.1,4.9)
       + wave(p,vec2(.042,.026),1.75,1.3)
       + wave(p,vec2(-.017,.055),1.02,3.2)
       + wave(p,vec2(.027,-.053),.76,5.3)
       + wave(p,vec2(-.071,.008),.48,2.2)
       + wave(p,vec2(-.044,.067),.35,.4)
       + wave(p,vec2(.034,.088),.225,4.2)
       + wave(p,vec2(-.107,-.028),.12,1.8);
}
void main(){
  vec2 index=vec2(mod(float(gl_VertexID),grid.x),floor(float(gl_VertexID)/grid.x));
  // Omit rays to the left of the illuminated footprint, allowing for wave deflection.
  source=index/(grid-1.)*(vec2(.55,1.)*size+176.)+vec2(.45*size.x,0.)-88.;
  // Sample in floor coordinates, compensating for the offset of an
  // unperturbed ray. Foreshorten the far end of the pool.
  float scale=mix(.59,.86,smoothstep(400.,1100.,size.x));
  float stretch=2.56-1.00*source.y/size.y;
  vec2 p=vec2(source.x-size.x+.34*source.y,source.y*stretch)/scale;
  vec3 h=surface(p);
  vec2 d=source-touch.xy;
  float r=length(d), ring=r-touch.z*126.;
  h.xy+=d/max(1.,r)*sin(.18*ring)*.135*exp(-.001*ring*ring)
          *smoothstep(0.,.12,touch.z)*(1.-smoothstep(.15,2.4,touch.z));
  vec3 sun=normalize(vec3(-1.,.74,-.88));
  vec3 flatRay=refract(sun,vec3(0.,0.,1.),1./1.333);
  vec3 ray=refract(sun,normalize(vec3(-h.xy,1.)),1./1.333);
  const float depth=322.;
  vec2 shift=depth*flatRay.xy/flatRay.z-(depth+h.z)*ray.xy/ray.z;
  shift.y/=(2.*stretch-2.56);
  shift.x-=.34*shift.y;
  vec2 floorPoint=source+scale*shift;
  gl_Position=vec4((floorPoint/size*2.-1.)*vec2(1.,-1.),0.,1.);
}`;

// Accumulate flux from all overlapping triangles. Keep headroom for
// multiple rays hitting the same point along a fold.
const focus = `#version 300 es
precision highp float;
uniform float texelArea;
in vec2 source;
out vec4 color;
void main(){
  vec2 a=dFdx(source), b=dFdy(source);
  float power=abs(a.x*b.y-a.y*b.x)/texelArea;
  color=vec4(min(power*.09,1.));
}`;

const shade = `#version 300 es
${uniforms}
uniform sampler2D caustics;
in vec2 uv;
out vec4 color;

void main(){
  vec3 paper=mix(vec3(.9882),vec3(.0863,.0863,.098),night);
  if(uv.x<.46){
    color=vec4(paper,1.);
    return;
  }
  vec2 q=vec2(uv.x,1.-uv.y);
  vec2 delta=1./vec2(textureSize(caustics,0));
  // The sun has finite angular extent. Resolve a soft core and a wider
  // lobe of scattered light instead of showing the triangle boundaries.
  vec2 dx=vec2(delta.x*1.38,0.),dy=vec2(0.,delta.y*1.38);
  float core=.14*texture(caustics,q).r
    +.1225*(texture(caustics,q+dx).r+texture(caustics,q-dx).r
           +texture(caustics,q+dy).r+texture(caustics,q-dy).r)
    +.0925*(texture(caustics,q+dx+dy).r+texture(caustics,q-dx+dy).r
           +texture(caustics,q+dx-dy).r+texture(caustics,q-dx-dy).r);
  float halo=.25*(texture(caustics,q+2.6*dx).r+texture(caustics,q-2.6*dx).r
                + texture(caustics,q+2.6*dy).r+texture(caustics,q-2.6*dy).r);
  vec2 p=vec2(1.-uv.x,uv.y);
  float across=p.x-.58*p.y;
  float along=p.x*.74+p.y;
  float windowLight=smoothstep(-.46,-.08,across)*(1.-smoothstep(.04,.44,across));
  float falloff=1.-smoothstep(.04,1.08,along);
  float pool=falloff*(.025+.975*windowLight)*(1.-smoothstep(.21,.54,p.x));
  pool*=mix(.63,1.,smoothstep(430.,960.,size.x));
  float light=1.-exp(-max(0.,core*.82+halo*.18-.022)*4.5);
  vec3 stone=mix(vec3(.826,.865,.851),vec3(.116,.139,.143),night);
  vec3 sunlit=mix(vec3(1.053,1.044,1.032),vec3(.32,.35,.34),night);
  vec3 lit=mix(stone,sunlit,light);
  color=vec4(mix(paper,lit,pool),1.);
}`;

function createPool(gl: WebGL2RenderingContext) {
  const mesh = pass(gl, rays, focus);
  const floor = pass(gl, screen, shade);
  const map = gl.createTexture(),
    target = gl.createFramebuffer(),
    indices = gl.createBuffer();
  function dispose() {
    gl.deleteTexture(map);
    gl.deleteFramebuffer(target);
    gl.deleteBuffer(indices);
    mesh?.dispose();
    floor?.dispose();
  }
  if (!mesh || !floor || !map || !target || !indices) {
    dispose();
    return;
  }
  const grid = mesh.location('grid'),
    area = mesh.location('texelArea');
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  let cols = 0,
    rows = 0,
    w = 0,
    h = 0,
    count = 0;
  return {
    draw(frame: Frame) {
      const { width, height } = frame;
      const ratio = Math.min(1, 1220 / width, 960 / height);
      if (w !== Math.ceil(width * ratio) || h !== Math.ceil(height * ratio)) {
        w = Math.ceil(width * ratio);
        h = Math.ceil(height * ratio);
        cols = Math.ceil(((width * 0.55 + 176) * ratio) / 3) + 1;
        rows = Math.ceil(((height + 176) * ratio) / 3) + 1;
        const elements = new Uint32Array((cols * 2 + 1) * (rows - 1));
        count = 0;
        for (let y = 0; y < rows - 1; y++) {
          for (let x = 0; x < cols; x++) {
            elements[count++] = y * cols + x;
            elements[count++] = (y + 1) * cols + x;
          }
          elements[count++] = 0xffffffff;
        }
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elements, gl.STATIC_DRAW);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, w, h);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.clear(gl.COLOR_BUFFER_BIT);
      mesh.use(frame);
      gl.uniform2f(grid, cols, rows);
      gl.uniform1f(area, (width * height) / (w * h));
      gl.drawElements(gl.TRIANGLE_STRIP, count, gl.UNSIGNED_INT, 0);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      floor.use(frame);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}

export default function Pool() {
  return <Scene create={createPool} />;
}
