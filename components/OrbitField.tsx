import React, { useEffect, useRef } from 'react';
import { POINT_FRAG, clamp01, lerp, linkProgram, lookAt, perspective, prefersReducedMotion, isSoftwareRenderer, whenIdle, createTextMask } from './scene/gl';

/*
 * OrbitField: scroll-driven particle scene for the home page (raw WebGL, no 3D library).
 *
 * One cloud of points has three formations, morphed in the vertex shader:
 *   1. Matrix: a 3D grid of points receding into the distance, with pulses of light.
 *   2. Orbit: three tilted rings of particles circling a bright core.
 *   3. Mark: the Orbytrixx X with its orbit ring (the logo), made of light.
 *
 * Scroll position decides the formation:
 *   hero -> matrix, services -> orbit, process/close -> mark.
 *
 * The canvas is fixed behind the page, ignores the pointer, and is skipped
 * entirely for reduced-motion users or browsers without WebGL.
 */

const VERT = `
attribute vec3 aGrid;
attribute vec4 aOrbit;   // ring index, angle, radial jitter, height jitter (ring 3 = core xyz)
attribute vec3 aLogo;
attribute vec3 aLogoColor;
attribute vec4 aRand;
uniform mat4 uProj;
uniform mat4 uView;
uniform float uTime;
uniform float uS1;       // matrix -> orbit
uniform float uS2;       // orbit -> mark
uniform float uOffsetX;
uniform float uOffsetY;
uniform float uMouseX;
uniform float uMouseY;
uniform float uSize;
uniform float uDpr;
uniform float uFade;
uniform float uStage;
uniform float uLogoScale;
varying vec3 vColor;
varying float vAlpha;

mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotZ(float a){ float c=cos(a), s=sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }

vec3 gridPos(){
  vec3 p = aGrid;
  p.y += 0.05 * sin(p.x * 2.2 + uTime * 0.5) + 0.045 * cos(p.z * 2.8 + uTime * 0.37);
  return p;
}

vec3 orbitPos(){
  float ring = aOrbit.x;
  if (ring > 2.5) {
    return aOrbit.yzw * (1.0 + 0.06 * sin(uTime * 1.3 + aRand.x * 6.28));
  }
  float speed = ring < 0.5 ? 0.16 : (ring < 1.5 ? -0.11 : 0.075);
  float radius = ring < 0.5 ? 1.0 : (ring < 1.5 ? 0.66 : 1.34);
  float th = aOrbit.y + uTime * speed;
  vec3 p = vec3(cos(th) * (radius + aOrbit.z), aOrbit.w, sin(th) * (radius + aOrbit.z));
  mat3 tilt = ring < 0.5 ? rotZ(0.44) * rotX(0.43)
            : (ring < 1.5 ? rotZ(-0.62) * rotX(0.62) : rotZ(1.05) * rotX(0.32));
  return tilt * p * 0.85;
}

void main(){
  float d1 = aRand.x * 0.35;
  float s1 = smoothstep(d1, d1 + 0.65, uS1);
  float d2 = aRand.y * 0.35;
  float s2 = smoothstep(d2, d2 + 0.65, uS2);

  vec3 p = mix(gridPos(), orbitPos(), s1);
  p += (aRand.zwx - 0.5) * 0.9 * s1 * (1.0 - s1);       // swirl while in flight
  p = mix(p, aLogo * uLogoScale, s2);
  p += (aRand.wxy - 0.5) * 0.7 * s2 * (1.0 - s2);

  float spin = (uTime * 0.045 + uMouseX * 0.22) * (1.0 - s2) + uMouseX * 0.08 * s2;
  p = rotY(spin) * rotX(uMouseY * 0.1) * p;
  p.x += uOffsetX;
  p.y += uOffsetY;

  vec4 mv = uView * vec4(p, 1.0);
  gl_Position = uProj * mv;
  float depth = -mv.z;
  gl_PointSize = uSize * uDpr * (0.75 + aRand.z * 0.8) * mix(1.0, 1.25, s2) / depth;

  vec3 blue = vec3(0.23, 0.51, 0.96);
  vec3 light = vec3(0.86, 0.91, 1.0);
  vec3 base = mix(blue, light, step(0.74, aRand.z));
  vColor = mix(base, aLogoColor, s2);

  float a = 0.45 + 0.55 * aRand.w;
  a *= smoothstep(7.5, 2.4, depth);                         // fade into the distance
  a *= 0.8 + 0.2 * sin(uTime * 1.7 + aRand.x * 40.0);       // twinkle
  float pulse = pow(max(0.0, sin(aGrid.x * 1.1 + aGrid.z * 0.7 - uTime * 0.85)), 14.0);
  a *= mix(1.5, 1.0, s1);                                   // the matrix reads brighter in the hero
  a += (1.0 - s1) * pulse * 0.9;                            // light running across the matrix
  vAlpha = a * uFade * uStage;
}
`;



function buildData(cols: number, rows: number) {
  const n = cols * rows;
  const grid = new Float32Array(n * 3);
  const orbit = new Float32Array(n * 4);
  const logo = new Float32Array(n * 3);
  const logoColor = new Float32Array(n * 3);
  const rand = new Float32Array(n * 4);
  const white = [0.97, 0.98, 1.0];
  const blue = [0.23, 0.51, 0.96];
  const r = Math.random;
  const c25 = Math.cos(0.436), s25 = Math.sin(0.436); // 25 degrees, like the logo

  for (let i = 0; i < n; i++) {
    // 1. Matrix: floor grid from near (z 1.3) to far (z -3.2)
    const gx = i % cols, gz = Math.floor(i / cols);
    grid[i * 3] = (gx / (cols - 1) - 0.5) * 5.6;
    grid[i * 3 + 1] = -0.62;
    grid[i * 3 + 2] = 1.3 - (gz / (rows - 1)) * 4.5;

    for (let k = 0; k < 4; k++) rand[i * 4 + k] = r();

    // 2. Orbit: three rings plus a core
    const pick = r();
    if (pick < 0.9) {
      orbit[i * 4] = pick < 0.36 ? 0 : pick < 0.62 ? 1 : 2;
      orbit[i * 4 + 1] = r() * Math.PI * 2;
      orbit[i * 4 + 2] = (r() - 0.5) * 0.08;
      orbit[i * 4 + 3] = (r() - 0.5) * 0.05;
    } else {
      const u = r() * 2 - 1, th = r() * Math.PI * 2, rad = 0.17 * Math.cbrt(r());
      const sq = Math.sqrt(1 - u * u);
      orbit[i * 4] = 3;
      orbit[i * 4 + 1] = Math.cos(th) * sq * rad;
      orbit[i * 4 + 2] = Math.sin(th) * sq * rad;
      orbit[i * 4 + 3] = u * rad;
    }

    // 3. Mark: the logo's X strokes and its orbit ring
    let x: number, y: number, z: number, col: number[];
    if (r() < 0.45) {
      const th = r() * Math.PI * 2;
      const k = 1 + (r() - 0.5) * 0.05;
      const ex = Math.cos(th) * 0.96 * k, ey = Math.sin(th) * 0.4 * k;
      const back = ey > 0;
      x = ex * c25 - ey * s25;
      y = ex * s25 + ey * c25;
      z = back ? -0.07 : 0.07;
      col = back ? blue.map((v) => v * 0.45) : blue;
    } else {
      const v = r();
      // SVG strokes: (35,35)-(65,65) white, (65,35)-(50,50) blue, (50,50)-(35,65) white
      const [ax, ay, bx, by, cc] =
        v < 0.5 ? [-0.3, 0.3, 0.3, -0.3, white] : v < 0.75 ? [0.3, 0.3, 0, 0, blue] : [0, 0, -0.3, -0.3, white];
      const t = r();
      const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
      const off = (r() - 0.5) * 0.11;
      x = ax + dx * t + (-dy / len) * off;
      y = ay + dy * t + (dx / len) * off;
      z = (r() - 0.5) * 0.05;
      col = cc as number[];
    }
    logo[i * 3] = x;
    logo[i * 3 + 1] = y;
    logo[i * 3 + 2] = z;
    logoColor.set(col, i * 3);
  }
  return { n, grid, orbit, logo, logoColor, rand };
}

const OrbitField: React.FC = () => {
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
    if (!canvas) return;
    if (prefersReducedMotion()) return;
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
    const data = buildData(small ? 100 : 150, small ? 70 : 120);
    const attr = (name: string, arr: Float32Array, size: number) => {
      const loc = gl.getAttribLocation(prog, name);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    attr('aGrid', data.grid, 3);
    attr('aOrbit', data.orbit, 4);
    attr('aLogo', data.logo, 3);
    attr('aLogoColor', data.logoColor, 3);
    attr('aRand', data.rand, 4);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const textMask = createTextMask(gl);
    const U = {
      mask: u('uMask'), viewport: u('uViewport'), maskStrength: u('uMaskStrength'),
      proj: u('uProj'), view: u('uView'), time: u('uTime'), s1: u('uS1'), s2: u('uS2'), offsetX: u('uOffsetX'), offsetY: u('uOffsetY'),
      mouseX: u('uMouseX'), mouseY: u('uMouseY'), size: u('uSize'), dpr: u('uDpr'), fade: u('uFade'), stage: u('uStage'), logoScale: u('uLogoScale'),
    };

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE); // additive light
    gl.clearColor(0, 0, 0, 0);

    let dpr = 1;
    let aspect = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = window.innerWidth, h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      aspect = w / h;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    // Section positions that drive the morphs
    const marks = { services: 0, process: 0, close: 0 };
    const measure = () => {
      const top = (sel: string) => {
        const el = document.querySelector(sel);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      };
      marks.services = top('#services-heading');
      marks.process = top('#process-heading');
      marks.close = top('#close-heading');
    };
    measure();
    const ro = new ResizeObserver(() => { measure(); });
    ro.observe(document.body);

    const target = { s1: 0, s2: 0, mx: 0, my: 0 };
    const cur = { s1: 0, s2: 0, mx: 0, my: 0, fade: 0 };
    const onScroll = () => {
      const y = window.scrollY, vh = window.innerHeight;
      target.s1 = clamp01((y - vh * 0.08) / Math.max(1, marks.services - vh * 0.45 - vh * 0.08));
      // The mark assembles only as the closing section arrives
      target.s2 = clamp01((y - (marks.close - vh * 1.1)) / Math.max(1, vh * 0.55));

    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.mx = (e.clientX / window.innerWidth - 0.5) * 2;
      target.my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);
    window.addEventListener('resize', measure);
    window.addEventListener('pointermove', onPointer, { passive: true });

    const start = performance.now();
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const t = (performance.now() - start) / 1000;
      cur.s1 = lerp(cur.s1, target.s1, 0.07);
      cur.s2 = lerp(cur.s2, target.s2, 0.07);
      cur.mx = lerp(cur.mx, target.mx, 0.05);
      cur.my = lerp(cur.my, target.my, 0.05);
      cur.fade = Math.min(1, cur.fade + 0.02);

      const wide = aspect > 1.1;
      // Matrix: camera above the grid looking down; orbit and mark: straight on, set to the right on wide screens
      const camY = lerp(0.95, 0.0, cur.s1);
      const lookY = lerp(-0.32, 0.0, cur.s1);
      // Orbit sits to the right, partly off screen, so text stays readable;
      // the mark moves into the empty right half of the closing section.
      const offset = wide ? lerp(lerp(0, 1.25, cur.s1), 1.0, cur.s2) : 0;
      // Brightness per stage: matrix full, orbit dimmed behind text, mark bright
      const stage = lerp(lerp(1.0, 0.5, cur.s1), 0.95, cur.s2);
      // Phones: keep the hero matrix bright, dim later stages behind the text,
      // and drop the mark below the closing text
      const mobileDim = wide ? 1 : lerp(0.75, 0.55, cur.s1);
      // The mark is pinned to the closing section, not the screen: it scrolls up
      // with that section, so the footer can never slide over it. Desktop: the
      // section's middle (right half is left empty for it). Phones: the space
      // left under the closing text.
      let offsetY = 0;
      let leave = 0;
      const closeSection = document.getElementById('close-heading')?.closest('section');
      if (closeSection && cur.s2 > 0.001) {
        const r = closeSection.getBoundingClientRect();
        const vh = window.innerHeight;
        const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const anchorPx = wide ? r.top + r.height / 2 : r.bottom - remPx * 12;
        const worldPerPx = (2 * Math.tan(0.31) * 3.7) / vh; // visible height at the mark's depth
        offsetY = cur.s2 * (vh / 2 - anchorPx) * worldPerPx;
        // Leaving: the formed mark holds while its section is on screen, then fades
        // so that it is fully gone by the time its top edge reaches the navbar.
        // Uses the mark's real on-screen size, so it works at every screen size.
        const logoScaleNow = wide ? 0.92 : Math.min(0.92, (0.56 * aspect) / 0.46);
        const logoHalfPx = 0.58 * logoScaleNow * (1 / worldPerPx);
        const navPx = 4.5 * remPx;
        const fadeSpan = vh * 0.15;
        leave = clamp01((navPx + logoHalfPx + fadeSpan - anchorPx) / fadeSpan);
      }

      gl.uniformMatrix4fv(U.proj, false, perspective(0.62, aspect, 0.1, 50));
      gl.uniformMatrix4fv(U.view, false, lookAt([0, camY, 3.7], [0, lookY, 0], [0, 1, 0]));
      gl.uniform1f(U.time, t);
      gl.uniform1f(U.s1, cur.s1);
      gl.uniform1f(U.s2, cur.s2);
      gl.uniform1f(U.offsetX, offset);
      gl.uniform1f(U.offsetY, offsetY);
      gl.uniform1f(U.mouseX, cur.mx);
      gl.uniform1f(U.mouseY, cur.my);
      gl.uniform1f(U.size, small ? 7.5 : 8.5);
      gl.uniform1f(U.dpr, dpr);
      gl.uniform1f(U.fade, cur.fade * mobileDim * (1 - leave));
      gl.uniform1f(U.stage, stage);
      // Phones: shrink the mark so its ring fits the screen width
      gl.uniform1f(U.logoScale, wide ? 0.92 : Math.min(0.92, 0.56 * aspect / 0.46));

      gl.clear(gl.COLOR_BUFFER_BIT);
      textMask.update();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textMask.tex);
      gl.uniform1i(U.mask, 0);
      gl.uniform2f(U.viewport, canvas.width, canvas.height);
      gl.uniform1f(U.maskStrength, 0.9);
      gl.drawArrays(gl.POINTS, 0, data.n);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pointermove', onPointer);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
    }

    return () => {
      cancelled = true;
      cancelIdle();
      dispose?.();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 w-full h-full pointer-events-none z-0" />;
};

export default OrbitField;
