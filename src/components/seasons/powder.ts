// The bottom 40 CSS pixels look down into a shallow bank of loose powder.
// Integrate a cross-section of the snow once on resize, then reuse its light
// and opacity for both the ground and the falling flakes' contact points.
export const stripHeight = 40;

export const stripVertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  gl_Position = vec4(uv * 2. - 1., 0., 1.);
}`;

export const volume = `#version 300 es
precision highp float;
uniform highp sampler3D noiseField;
uniform float width;
in vec2 uv;
out vec4 result;

float noiseAt(vec3 p) {
  return textureLod(noiseField, p / 32., 0.).r - .5;
}

// Broad drifts, wind-carved ridges and grains. The bank tapers away
// from the lens in depth, leaving the front face open to the light.
float surface(vec3 p, float base) {
  return base - .038 * (p.z - 17.) * (p.z - 17.)
    + 8.1 * noiseAt(p / vec3(18., 90., 9.))
    + 3.7 * noiseAt(p / vec3(5.5, 15., 4.))
    + 1.4 * noiseAt(p * .61);
}

void main() {
  float x = uv.x * width;
  float y = uv.y * ${stripHeight}.;
  float shoulder = smoothstep(0., .34, abs(uv.x - .5));
  float size = mix(.65, 1., smoothstep(370., 960., width));
  float drift = x / 94.;
  drift = floor(drift) + smoothstep(0., 1., fract(drift));
  float base = 3.8 + size * (8. + shoulder * 8. + 17. * noiseAt(vec3(drift + .5, 7.5, .5))
                  + 7. * noiseAt(vec3(x / 37. + .5, 1.5, .5)));
  if (y > base + 10.) { result = vec4(0.); return; }
  float jitter = noiseAt(vec3(gl_FragCoord.xy, 3.5));
  float transmittance = 1.;
  float light = 0.;
  float rim = 0.;
  // Orthographic camera tilted down. Each segment absorbs a fraction
  // of the light behind it and scatters soft skylight back to the lens.
  for (int i = 0; i < 44; i++) {
    float z = float(i) + jitter;
    vec3 p = vec3(x, y + 8. - z * .36, z);
    float depth = surface(p, base) - p.y;
    if (depth < -1.65) continue;
    float grain = noiseAt(p * 1.65);
    float density = smoothstep(-1.25, 1.6, depth + grain * 1.55);
    float absorbed = 1. - exp(-density * .87);
    vec3 towardSun = vec3(-.72, .72, .85);
    vec3 a = p + towardSun * 2.;
    vec3 b = p + towardSun * 6.;
    float near = surface(a, base) - a.y;
    float far = surface(b, base) - b.y;
    float sun = exp(-.7 * max(0., near + .6) - .47 * max(0., far));
    float sky = exp(-.29 * max(0., depth));
    light += transmittance * absorbed * (.67 * sun + .33 * sky + grain * .18);
    rim += transmittance * absorbed * smoothstep(12., 23., z);
    transmittance *= 1. - absorbed;
    if (transmittance < .012) break;
  }
  result = vec4(light, rim, jitter + .5, 1. - transmittance);
}`;

export const composite = `#version 300 es
precision highp float;
uniform sampler2D bank;
uniform float night, buildup;
in vec2 uv;
out vec4 color;
void main() {
  vec4 field = texture(bank, vec2(uv.x,uv.y / buildup));
  float light = clamp(field.r / max(.01,field.a), 0., 1.);
  float rim = field.g / max(.01,field.a);
  float spark = smoothstep(.88, .995, field.b) * light;
  vec3 day = mix(vec3(.77,.79,.815), vec3(1.), light + rim * .26 + spark * .35);
  vec3 dark = mix(vec3(.097,.104,.12), vec3(.52,.545,.58), light * .85 + rim * .67 + spark * .52);
  color = vec4(mix(day, dark, night) * field.a, field.a);
}`;
