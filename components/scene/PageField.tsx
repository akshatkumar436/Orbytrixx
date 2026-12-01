import React, { useEffect, useRef } from 'react';
import { POINT_FRAG, clamp01, lerp, linkProgram, lookAt, perspective, prefersReducedMotion, isSoftwareRenderer, whenIdle, createTextMask } from './gl';

/*
 * PageField: the scroll-driven particle scene for inner pages.
 * Each page has its own preset of three formations (A -> B -> C). Scrolling
 * through the page morphs the cloud from A to B (first half) and B to C
 * (second half). Same engine as the home scene, a different story per page.
 */

type Vec = [number, number, number];
type Gen = (n: number) => Float32Array;

const r = Math.random;
const gauss = () => {
  let u = 0, v = 0;
  while (u === 0) u = r();
  while (v === 0) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const rotate = (p: Vec, ax: number, ay: number): Vec => {
  // rotate around X then Y
  const [x, y, z] = p;
  const cy = Math.cos(ax), sy = Math.sin(ax);
  const y1 = y * cy - z * sy, z1 = y * sy + z * cy;
  const cx = Math.cos(ay), sx = Math.sin(ay);
  return [x * cx + z1 * sx, y1, -x * sx + z1 * cx];
};
const fill = (n: number, f: (i: number) => Vec) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set(f(i), i * 3);
  return a;
};

/* ---------- Formations ---------- */
const origin: Gen = (n) => fill(n, () => [gauss() * 0.05, gauss() * 0.05, gauss() * 0.05]);

const galaxy: Gen = (n) =>
  fill(n, (i) => {
    const arm = i % 2;
    const t = Math.sqrt(r());
    const th = t * 3.4 * Math.PI + arm * Math.PI + gauss() * 0.18;
    const rad = 0.08 + t * 1.3;
    return rotate([Math.cos(th) * rad, gauss() * 0.05 * (1.2 - t), Math.sin(th) * rad], 0.55, 0.2);
  });

const shell = (radius: number): Gen => (n) =>
  fill(n, (i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const rr = Math.sqrt(1 - y * y);
    const th = i * 2.399963;
    const k = radius * (1 + gauss() * 0.015);
    return [Math.cos(th) * rr * k, y * k, Math.sin(th) * rr * k];
  });

const tunnel: Gen = (n) =>
  fill(n, () => {
    const th = r() * Math.PI * 2;
    const rad = 0.95 + gauss() * 0.04;
    return [Math.cos(th) * rad, Math.sin(th) * rad, -6 + r() * 8];
  });

const lattice: Gen = (n) => {
  const m = Math.round(Math.cbrt(n));
  return fill(n, (i) => {
    const gx = i % m, gy = Math.floor(i / m) % m, gz = Math.floor(i / (m * m)) % m;
    const s = 1.25 / (m - 1);
    return rotate([gx * s - 0.625, gy * s - 0.625, gz * s - 0.625], 0.55, 0.65);
  });
};

const ring = (scale: number): Gen => (n) => {
  const c = Math.cos(0.436), s = Math.sin(0.436);
  return fill(n, () => {
    const th = r() * Math.PI * 2;
    const k = 1 + gauss() * 0.02;
    const ex = Math.cos(th) * scale * k, ey = Math.sin(th) * 0.42 * scale * k;
    return [ex * c - ey * s, ex * s + ey * c, gauss() * 0.04 + (ey > 0 ? -0.05 : 0.05)];
  });
};

const scatter: Gen = (n) => fill(n, () => [(r() - 0.5) * 3.6, (r() - 0.5) * 2.2, (r() - 0.5) * 2]);

const clusters = (k: number, radius: number): Gen => (n) =>
  fill(n, (i) => {
    const c = i % k;
    const th = (c / k) * Math.PI * 2;
    const center: Vec = [Math.cos(th) * radius, Math.sin(th * 2) * 0.18, Math.sin(th) * radius];
    return rotate([center[0] + gauss() * 0.09, center[1] + gauss() * 0.09, center[2] + gauss() * 0.09], 0.45, 0);
  });

const helix: Gen = (n) =>
  fill(n, (i) => {
    if (i % 7 === 0) {
      // rungs between the two strands
      const step = Math.floor(r() * 18);
      const t = step / 17;
      const th = t * 4 * Math.PI;
      const f = r();
      const a: Vec = [Math.cos(th) * 0.45, (t - 0.5) * 2.4, Math.sin(th) * 0.45];
      const b: Vec = [Math.cos(th + Math.PI) * 0.45, (t - 0.5) * 2.4, Math.sin(th + Math.PI) * 0.45];
      return rotate([a[0] + (b[0] - a[0]) * f, a[1], a[2] + (b[2] - a[2]) * f], 0, 0.3);
    }
    const strand = i % 2;
    const t = r();
    const th = t * 4 * Math.PI + strand * Math.PI;
    return rotate([Math.cos(th) * 0.45 + gauss() * 0.02, (t - 0.5) * 2.4, Math.sin(th) * 0.45 + gauss() * 0.02], 0, 0.3);
  });

/* ---------- Presets per page ---------- */
export type Preset = {
  a: Gen;
  b: Gen;
  c: Gen;
  /** formation A flows toward the camera (tunnel) */
  flowA?: number;
  /** spin while in formation A (0 = still) */
  spinA?: number;
  /** horizontal position on wide screens (world units, + = right) */
  offsetX?: number;
  /** overall brightness behind text */
  dim?: number;
  /** share of white points vs brand blue */
  light?: number;
};

export const presets: Record<string, Preset> = {
  '/about': { a: origin, b: galaxy, c: shell(0.95), offsetX: 1.15, dim: 0.5 },
  '/why-us': { a: tunnel, b: lattice, c: ring(1.0), flowA: 1.1, spinA: 0, offsetX: 1.15, dim: 0.5 },
  '/services': { a: helix, b: shell(0.9), c: clusters(7, 1.05), offsetX: -1.3, dim: 0.45 },
  '/careers': { a: scatter, b: clusters(4, 0.95), c: helix, offsetX: 1.15, dim: 0.45 },
  // behind the form panel, so the ring frames the form instead of crossing text
  '/contact': { a: ring(1.45), b: ring(1.45), c: ring(1.45), offsetX: 0.75, dim: 0.5, light: 0.15 },
};

/** Unknown addresses (404): loose particles settling into the orbit ring. */
export const notFoundPreset: Preset = { a: scatter, b: ring(1.1), c: ring(1.1), offsetX: 0.9, dim: 0.5 };

const VERT = `
attribute vec3 aA;
attribute vec3 aB;
attribute vec3 aC;
attribute vec4 aRand;
uniform mat4 uProj;
uniform mat4 uView;
uniform float uTime;
uniform float uS1;
uniform float uS2;
uniform float uOffsetX;
uniform float uOffsetY;
uniform float uMouseX;
uniform float uMouseY;
uniform float uSize;
uniform float uDpr;
uniform float uFade;
uniform float uFlowA;
uniform float uSpinA;
uniform float uLight;
varying vec3 vColor;
varying float vAlpha;

mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }

void main(){
  vec3 a = aA;
  if (uFlowA > 0.0) a.z = mod(a.z + uTime * uFlowA + 6.0, 8.0) - 6.0;

  float d1 = aRand.x * 0.35;
  float s1 = smoothstep(d1, d1 + 0.65, uS1);
  float d2 = aRand.y * 0.35;
  float s2 = smoothstep(d2, d2 + 0.65, uS2);

  vec3 p = mix(a, aB, s1);
  p += (aRand.zwx - 0.5) * 0.9 * s1 * (1.0 - s1);
  p = mix(p, aC, s2);
  p += (aRand.wxy - 0.5) * 0.7 * s2 * (1.0 - s2);
  p += 0.012 * vec3(sin(uTime * 0.7 + aRand.x * 30.0), cos(uTime * 0.6 + aRand.y * 30.0), sin(uTime * 0.5 + aRand.z * 30.0));

  float spin = uTime * 0.06 * mix(uSpinA, 1.0, s1) + uMouseX * 0.2;
  p = rotY(spin) * rotX(uMouseY * 0.1) * p;
  p.x += uOffsetX;
  p.y += uOffsetY;

  vec4 mv = uView * vec4(p, 1.0);
  gl_Position = uProj * mv;
  float depth = -mv.z;
  gl_PointSize = min(uSize * uDpr * (0.75 + aRand.z * 0.8) / depth, 14.0 * uDpr);

  vec3 blue = vec3(0.23, 0.51, 0.96);
  vec3 light = vec3(0.86, 0.91, 1.0);
  vColor = mix(blue, light, step(1.0 - uLight, aRand.z));

  float al = 0.45 + 0.55 * aRand.w;
  al *= smoothstep(8.0, 2.2, depth) * smoothstep(0.4, 1.4, depth);
  al *= 0.8 + 0.2 * sin(uTime * 1.7 + aRand.x * 40.0);
  vAlpha = al * uFade;
}
`;

const PageField: React.FC<{ preset: Preset }> = ({ preset }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    // Start after first paint and compile in the background, so the page never stalls
    const cancelIdle = whenIdle(() => {
      start().then((d) => {
        if (cancelled) d?.();
        else dispose = d;
      });
    });

    async function start(): Promise<(() => void) | undefined> {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) return;
    if (isSoftwareRenderer(gl)) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return;
    }
    const prog = await linkProgram(gl, VERT, POINT_FRAG, () => cancelled);
    if (!prog) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return;
    }
    gl.useProgram(prog);

    const small = window.innerWidth < 768;
    const n = small ? 6000 : 14000;
    const rand = new Float32Array(n * 4);
    for (let i = 0; i < rand.length; i++) rand[i] = r();
    const attr = (name: string, arr: Float32Array, size: number) => {
      const loc = gl.getAttribLocation(prog, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    attr('aA', preset.a(n), 3);
    attr('aB', preset.b(n), 3);
    attr('aC', preset.c(n), 3);
    attr('aRand', rand, 4);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const textMask = createTextMask(gl);
    const U = {
      mask: u('uMask'), viewport: u('uViewport'), maskStrength: u('uMaskStrength'),
      proj: u('uProj'), view: u('uView'), time: u('uTime'), s1: u('uS1'), s2: u('uS2'), offsetX: u('uOffsetX'), offsetY: u('uOffsetY'),
      mouseX: u('uMouseX'), mouseY: u('uMouseY'), size: u('uSize'), dpr: u('uDpr'), fade: u('uFade'),
      flowA: u('uFlowA'), spinA: u('uSpinA'), light: u('uLight'),
    };
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);
    gl.uniform1f(U.flowA, preset.flowA ?? 0);
    gl.uniform1f(U.spinA, preset.spinA ?? 1);
    gl.uniform1f(U.light, preset.light ?? 0.28);
    gl.uniform1f(U.size, small ? 7 : 8);

    let dpr = 1;
    let aspect = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      aspect = window.innerWidth / window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const target = { s1: 0, s2: 0, mx: 0, my: 0 };
    const cur = { s1: 0, s2: 0, mx: 0, my: 0, fade: 0 };
    const onScroll = () => {
      // Progress through the page's content, ending where the footer starts to
      // appear, so the final formation is complete before it scrolls away.
      const vh = window.innerHeight;
      const footer = document.querySelector('footer');
      const footerTop = footer ? footer.getBoundingClientRect().top + window.scrollY : document.documentElement.scrollHeight;
      const contentMax = footerTop - vh;
      const p = contentMax < vh * 0.3 ? 1 : clamp01(window.scrollY / contentMax);
      target.s1 = clamp01((p - 0.04) / 0.38);
      target.s2 = clamp01((p - 0.55) / 0.4);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.mx = (e.clientX / window.innerWidth - 0.5) * 2;
      target.my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);
    window.addEventListener('resize', onScroll);
    window.addEventListener('pointermove', onPointer, { passive: true });

    const start = performance.now();
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      cur.s1 = lerp(cur.s1, target.s1, 0.07);
      cur.s2 = lerp(cur.s2, target.s2, 0.07);
      cur.mx = lerp(cur.mx, target.mx, 0.05);
      cur.my = lerp(cur.my, target.my, 0.05);
      cur.fade = Math.min(1, cur.fade + 0.025);
      const wide = aspect > 1.1;
      gl.uniformMatrix4fv(U.proj, false, perspective(0.62, aspect, 0.1, 50));
      gl.uniformMatrix4fv(U.view, false, lookAt([0, 0, 3.7], [0, 0, 0], [0, 1, 0]));
      gl.uniform1f(U.time, (performance.now() - start) / 1000);
      gl.uniform1f(U.s1, cur.s1);
      gl.uniform1f(U.s2, cur.s2);
      gl.uniform1f(U.offsetX, wide ? preset.offsetX ?? 1 : 0);
      // Once the footer comes into view, the scene moves up with the page
      // (as if attached to the last section), so the footer never covers it.
      let offsetY = 0;
      const footer = document.querySelector('footer');
      if (footer) {
        const vh = window.innerHeight;
        const footerAbsTop = footer.getBoundingClientRect().top + window.scrollY;
        // Pixels scrolled past the point where the footer first shows (short pages: from the top)
        const shift = window.scrollY - Math.max(0, footerAbsTop - vh);
        if (shift > 0) offsetY = (shift * 2 * Math.tan(0.31) * 3.7) / vh;
      }
      gl.uniform1f(U.offsetY, offsetY);
      gl.uniform1f(U.mouseX, cur.mx);
      gl.uniform1f(U.mouseY, cur.my);
      gl.uniform1f(U.dpr, dpr);
      gl.uniform1f(U.fade, cur.fade * (preset.dim ?? 0.7) * (wide ? 1 : 0.65));
      gl.clear(gl.COLOR_BUFFER_BIT);
      textMask.update();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textMask.tex);
      gl.uniform1i(U.mask, 0);
      gl.uniform2f(U.viewport, canvas.width, canvas.height);
      gl.uniform1f(U.maskStrength, 0.9);
      gl.drawArrays(gl.POINTS, 0, n);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pointermove', onPointer);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
    }

    return () => {
      cancelled = true;
      cancelIdle();
      dispose?.();
    };
  }, [preset]);

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 w-full h-full pointer-events-none z-0" />;
};

export default PageField;
