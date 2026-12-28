// A crosswind carries loose powder across the page. Crisp six-armed plates
// tumble in the focal plane, with fine powder behind and soft clumps nearby.
// Coordinates (including the cat's takeoff point) are CSS pixels, y down.
const vertex = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 viewport;
uniform float time, scale;
uniform vec3 breeze, jump;
out vec4 optics;
out vec2 spin;
out float tilt;

float random(inout uint seed) {
  seed = seed * 1664525u + 1013904223u;
  uint h = (seed ^ (seed >> 16u)) * 2246822519u;
  return float(h ^ (h >> 13u)) / 4294967296.;
}

void main() {
  uint seed = uint(gl_VertexID + 13);
  float x = random(seed);
  float y = random(seed);
  float depth = pow(random(seed), 2.1);
  float mass = random(seed);
  float phase = random(seed) * 6.283185;
  float flutter = time * (.8 + mass * 1.45) + phase;
  float speed = (27. + 103. * depth) * (.66 + mass * .63);

  // A shared gust reaches successive heights at different times. Wrap
  // outside the viewport to keep every entrance and exit continuous.
  vec2 field = viewport + 80.;
  vec2 p = vec2(x, y) * field;
  p.y += time * speed + sin(flutter) * (1. + depth * 4.);
  p.y = mod(p.y, field.y) - 40.;
  float gust = sin(.56 * time + p.y * .0028) * 49.
             + sin(.24 * time + p.y * .004 + x * 2.) * 69.;
  p.x += (.28 + depth) * (time * 13. + gust + cos(flutter) * 10. + sin(phase + time * .63) * 17.);
  p.x = mod(p.x, field.x) - 40.;
  vec2 delta = p - breeze.xy;
  p += (delta + vec2(-delta.y, delta.x) * .52) * breeze.z
       * exp(-dot(delta,delta) / 12500.) * (.19 + depth * .68);

  float blur = smoothstep(.83,1.,depth);
  float crystal = step(.53,depth) * step(depth,.84) * step(.89,mass);
  float diameter = (2.45 + 8.2 * depth + 20. * blur + 6. * crystal) * (.76 + .42 * mass);
  float angle = phase + (.38 + mass * .6) * time * (x > .5 ? 1. : -1.) + .3 * sin(flutter);
  tilt = .68 + .32 * cos(flutter * 1.35);
  float sheen = pow(max(0.,cos(flutter * 1.35 + phase)), 12.);
  float alpha = (.54 + .26 * mass + .19 * sheen) * (1. - .69 * blur);
  // Leave a quiet lane through the text, especially on narrow screens.
  float edge = smoothstep(.14, .49, abs(p.x / viewport.x - .5));
  alpha *= mix(.27, mix(.64, 1., smoothstep(380.,1000.,viewport.x)), edge);
  float snowline = mix(7., min(.034 * viewport.x, 46.), edge);
  alpha *= smoothstep(snowline - 4., snowline + 10., viewport.y - p.y);

  // Reserve the first sprites for a puff of snow dislodged by the cat.
  if (gl_VertexID < 28) {
    float age = jump.z;
    float life = .53 + y * .44;
    if (age < 0. || age > life) {
      gl_Position = vec4(2.,2.,0.,1.);
      gl_PointSize = 1.;
      return;
    }
    p = jump.xy + vec2((x-.5) * (14. + age * 180.), age * (209. * age - 58. - y * 132.));
    diameter = 2. + mass * 4.;
    alpha = .95 * (1. - smoothstep(.18, life, age));
    crystal = 0.;
    blur = 0.;
  }

  spin = vec2(cos(angle), sin(angle));
  optics = vec4(alpha, blur, crystal, sheen);
  gl_Position = vec4((p / viewport * 2. - 1.) * vec2(1.,-1.), 0., 1.);
  gl_PointSize = diameter * scale;
}`;

const fragment = `#version 300 es
precision highp float;
uniform float night;
in vec4 optics;
in vec2 spin;
in float tilt;
out vec4 color;

void main() {
  vec2 uv = gl_PointCoord * 2. - 1.;
  float blur = optics.y;
  vec2 p = mat2(spin.x, -spin.y, spin.y, spin.x) * uv;
  float r = length(uv);
  // Small, asymmetric clusters of ice become disks of confusion up close.
  vec2 grain = p * vec2(1., 1.26 - tilt * .32);
  float core = length(grain);
  float lobe = length(grain - vec2(.29, -.17)) * 1.52;
  float d0 = mix(min(core, lobe), r, blur);
  float density = (1. - smoothstep(.07, .85, d0)) * .79 + .21 * (1. - smoothstep(.07,.98,r));
  if (optics.z > .5) {
    // Fold a rotating crystal into one 30-degree sector. Distance to
    // the stem and side branch gives continuous subpixel edge coverage.
    p.y /= tilt;
    p = abs(p);
    vec2 arm = vec2(.5, .8660254);
    vec2 q = vec2(dot(p,arm), abs(dot(p,vec2(-arm.y,arm.x))));
    if (p.x > q.x) q = p;
    vec2 b = q - vec2(.43,0.);
    float branch = length(b - arm * clamp(dot(b,arm),0.,.31));
    float stem = length(q - vec2(min(q.x,.89),0.));
    float d = min(branch, stem);
    float aa = max(.04, fwidth(uv.x) * .65);
    density = max(density * .55, 1. - smoothstep(.074-aa,.074+aa,d));
  }
  // A blue scattering rim stays visible against paper. Backlit ice
  // turns almost white on the night palette.
  float light = clamp((1.-r)*.42 + optics.w*.22 - uv.y*.15,0.,1.);
  vec3 day = mix(vec3(.23,.44,.68),vec3(.92,.98,1.),light);
  float facet = (1. - smoothstep(.04,.46,length(uv+vec2(.06,.13)))) * (1. - blur);
  day = mix(day, vec3(1.), facet * (1. - .7 * optics.z));
  vec3 dark = mix(vec3(.64,.78,.98),vec3(1.),light + .22);
  float a = density * optics.x;
  color = vec4(mix(day, dark, night) * a, a);
}`;

export function createSnow(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power',
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  const attach = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  };
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const viewport = uniform('viewport'), scale = uniform('scale'), night = uniform('night');
  const clock = uniform('time'), breeze = uniform('breeze'), jump = uniform('jump');
  let count = 0;
  return {
    resize(width: number, height: number) {
      const area = width * height;
      const ratio = Math.min(devicePixelRatio, 1.75, Math.sqrt(3200000 / area));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(viewport, width, height);
      gl.uniform1f(scale, ratio);
      count = Math.min(1400, Math.ceil(area / 1760)) + 28;
    },
    draw(t: number, dark: boolean, wind: Float32Array, puff: Float32Array) {
      gl.uniform1f(clock, t);
      gl.uniform1f(night, dark ? 1 : 0);
      gl.uniform3fv(breeze, wind);
      gl.uniform3fv(jump, puff);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}
