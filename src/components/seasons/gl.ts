export function link(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) continue;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
}

export const screen = `#version 300 es
out vec2 uv;
void main() {
  vec2 q = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  uv = vec2(q.x, 1. - q.y);
  gl_Position = vec4(q * 2. - 1., 0., 1.);
}`;

export const uniforms = `
precision highp float;
uniform vec2 size;
uniform float t, night, home;
uniform vec3 touch;
`;

export interface Frame {
  width: number;
  height: number;
  time: number;
  dark: boolean;
  home: boolean;
  touch: Float32Array;
}

export function pass(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = link(gl, vertex, fragment);
  if (!program) return;
  const location = (name: string) => gl.getUniformLocation(program, name);
  const home = location('home');
  const size = location('size'),
    t = location('t'),
    night = location('night'),
    touch = location('touch');
  return {
    location,
    use(frame: Frame) {
      gl.useProgram(program);
      gl.uniform2f(size, frame.width, frame.height);
      gl.uniform1f(t, frame.time);
      gl.uniform1f(home, Number(frame.home));
      gl.uniform1f(night, frame.dark ? 1 : 0);
      gl.uniform3fv(touch, frame.touch);
    },
    dispose() {
      gl.deleteProgram(program);
    },
  };
}
