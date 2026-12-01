// Small WebGL helpers shared by the particle scenes (no 3D library needed).

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function perspective(fovy: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fovy / 2);
  const nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}

export function lookAt(eye: number[], center: number[], up: number[]) {
  const sub = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const norm = (a: number[]) => {
    const l = Math.hypot(a[0], a[1], a[2]);
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const z = norm(sub(eye, center));
  const x = norm(cross(up, z));
  const y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
}

/** Compiles and links a program; returns null (and logs) if the GPU refuses. */
export function createProgram(gl: WebGLRenderingContext, vert: string, frag: string): WebGLProgram | null {
  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) throw new Error('shader');
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader');
    return sh;
  };
  try {
    const prog = gl.createProgram();
    if (!prog) throw new Error('program');
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
    return prog;
  } catch (err) {
    console.warn('Particle scene disabled:', err);
    return null;
  }
}

/** Soft round point, additive light. */
export const POINT_FRAG = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
uniform sampler2D uMask;     // where text sits on screen (see createTextMask)
uniform vec2 uViewport;      // drawing buffer size in pixels
uniform float uMaskStrength; // how much particles dim behind text
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float behindText = texture2D(uMask, gl_FragCoord.xy / uViewport).r;
  float a = smoothstep(0.5, 0.05, d) * vAlpha * (1.0 - uMaskStrength * behindText);
  gl_FragColor = vec4(vColor * a, a);
}
`;

/**
 * Text mask: a small, soft-edged map of where text blocks (elements with the
 * `scrim` class) are on screen. The particle shader dims particles inside it,
 * so text stays readable without any overlay painted on top of the page
 * (overlays show as rings or boxes on dark gradients). Uploaded only when the
 * blocks move.
 */
export function createTextMask(gl: WebGLRenderingContext) {
  const W = 128;
  const H = 80;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  let last = '';
  const update = () => {
    if (!ctx) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 24;
    const rects: number[][] = [];
    document.querySelectorAll('.scrim').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.bottom < -pad || r.top > vh + pad) return;
      rects.push([((r.left - pad) / vw) * W, ((r.top - pad) / vh) * H, ((r.width + pad * 2) / vw) * W, ((r.height + pad * 2) / vh) * H]);
    });
    const key = rects.map((q) => q.map((v) => Math.round(v * 2)).join(',')).join(';');
    if (key === last) return;
    last = key;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    if ('filter' in ctx) ctx.filter = 'blur(2px)'; // softer edge where supported
    rects.forEach(([x, y, w, h]) => ctx.fillRect(x, y, w, h));
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); // canvas is top-down, GL is bottom-up
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  };
  return { tex, update };
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/** Runs `cb` once the browser is idle (after first paint), so scene setup never delays the page. */
export function whenIdle(cb: () => void): () => void {
  const w = window as IdleWindow;
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(cb, { timeout: 1200 });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(cb, 250);
  return () => window.clearTimeout(id);
}

/**
 * Compiles and links without blocking the main thread: with the
 * KHR_parallel_shader_compile extension the GPU links in the background and
 * we poll once per frame. Resolves to null if linking fails or `isCancelled`.
 */
export async function linkProgram(
  gl: WebGLRenderingContext,
  vert: string,
  frag: string,
  isCancelled: () => boolean
): Promise<WebGLProgram | null> {
  const prog = gl.createProgram();
  const vs = gl.createShader(gl.VERTEX_SHADER);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  if (!prog || !vs || !fs) return null;
  gl.shaderSource(vs, vert);
  gl.shaderSource(fs, frag);
  gl.compileShader(vs);
  gl.compileShader(fs);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  const ext = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null;
  if (ext) {
    while (!gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) {
      await new Promise((r) => requestAnimationFrame(r));
      if (isCancelled()) return null;
    }
  }
  if (isCancelled()) return null;
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('Particle scene disabled:', gl.getShaderInfoLog(vs) || gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog));
    return null;
  }
  return prog;
}

/**
 * True when WebGL is drawn by the CPU (SwiftShader, llvmpipe, Microsoft Basic
 * Render, etc.). Particle scenes are skipped there: software 3D would make
 * the page stutter on machines without graphics acceleration.
 * Developers can override with localStorage 'orbytrixx:force-scene' = '1'.
 */
export function isSoftwareRenderer(gl: WebGLRenderingContext): boolean {
  try {
    if (localStorage.getItem('orbytrixx:force-scene') === '1') return false;
  } catch {
    /* storage unavailable */
  }
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
}
