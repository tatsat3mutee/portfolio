import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

const RAMP = ' .:-=+*#%@';
const CW = 5;
const CH = 8.5;
const FPS = 24;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const bell = (v: number, s: number) => Math.exp((-v * v) / (s * s));

type RGB = [number, number, number];

/** Colour of the face at (x, y). One eye is 2 units wide, centred 1.95 from the nose; y points down. */
function shade(x: number, y0: number, gx: number, gy: number, open: number): RGB {
  const side = x < 0 ? -1 : 1;
  const u = Math.abs(x) - 1.95;
  const y = y0 + 0.1 * u;
  const arc = Math.max(0, 1 - u * u);
  const low = 0.27 * arc ** 0.8;
  const top = low - 0.015 + (-0.54 * arc ** 0.62 - low + 0.015) * open;

  if (arc > 0 && y > top && y < low) {
    const dx = u - gx * side * 0.34;
    const dy = y + 0.1 - gy * 0.17;
    const d = Math.hypot(dx, dy) / 0.46;
    const s = 0.25 + 0.75 * clamp((y - top) / 0.25);
    if (Math.abs(dx * side + 0.16) < 0.08 && Math.abs(dy + 0.16) < 0.09) return [255, 255, 255];
    if (d < 0.4) return [6, 3, 2];
    if (d < 1) {
      const k = s * (0.75 + 0.7 * dy) * (d > 0.86 ? 0.4 : 1);
      return [252 * k, 160 * k, 84 * k];
    }
    const k = s * (1 - 0.4 * u * u);
    return [246 * k, 232 * k, 222 * k];
  }

  let l = 0.78 - 0.3 * bell(Math.max(0, Math.abs(u) - 1), 0.4) * bell(y, 0.45) + 0.05 * bell(x + 0.1, 0.5);
  l -= 0.13 * bell(Math.abs(x) - 0.72, 0.4) * bell(y0 + 0.25, 0.9);
  if (arc > 0) {
    l *= 1 - (y <= top ? 0.95 * bell(top - y, 0.09) : 0.55 * bell(y - low, 0.05));
    l -= 0.3 * bell(y + 0.54 * arc ** 0.55 + 0.22, 0.05); // lid crease
  }
  const t = (u + 1.15) / 2.65;
  if (t > -0.05 && t < 1.02) l *= 1 - 0.94 * bell(y + 1 + 0.27 * Math.sin(t * 2.5) - 0.14 * t * t, 0.16 * (1.1 - t) + 0.03);
  l = clamp(l, 0.02, 1);
  return [226 * l, 164 * l * (0.8 + 0.2 * l), 126 * l * (0.75 + 0.25 * l)];
}

/** Ascii Eyes: a small live version. It blinks, and watches the cursor. */
export function EyesVisual() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;

    let cols = 0;
    let rows = 0;
    let id = 0;
    let last = 0;
    let visible = false;
    const eye = { x: 0, y: 0, tx: 0, ty: 0, blink: -1, nextBlink: 1500, nextLook: 0 };

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const { clientWidth: w, clientHeight: h } = cv;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cols = Math.ceil(w / CW);
      rows = Math.ceil(h / CH);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `600 8.4px 'Geist Mono Variable', ui-monospace, monospace`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
    };

    const draw = () => {
      const w = cols * CW;
      const h = rows * CH;
      // keep both eyes in view whatever the card's shape
      const hw = Math.max(3.25, (1.45 * w) / h);
      const hh = (hw * h) / w;
      const open = eye.blink < 0 ? 1 : Math.abs(Math.cos(Math.PI * eye.blink));
      ctx.clearRect(0, 0, w, h);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx = ((c + 0.5) / cols) * 2 - 1;
          const ny = ((r + 0.5) / rows) * 2 - 1;
          const v = 1 - 0.75 * clamp((Math.hypot(nx, ny) - 0.5) / 0.8);
          const rgb = shade(nx * hw, ny * hh - 0.28, eye.x, eye.y, open);
          const light = clamp(((rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 158) * v);
          const ch = RAMP[Math.round(light * (RAMP.length - 1))];
          if (ch === ' ') continue;
          ctx.fillStyle = `rgb(${rgb.map((k) => Math.round(clamp(k * v * 1.25, 0, 255))).join(' ')})`;
          ctx.fillText(ch, (c + 0.5) * CW, (r + 0.5) * CH);
        }
      }
    };

    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      if (now - last < 1000 / FPS) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (eye.blink < 0 && now > eye.nextBlink) {
        eye.blink = 0;
        eye.nextBlink = now + 2200 + Math.random() * 3000;
      }
      if (eye.blink >= 0) {
        eye.blink += dt / 0.24;
        if (eye.blink >= 1) eye.blink = -1;
      }
      if (now > eye.nextLook) {
        eye.tx = Math.random() * 1.6 - 0.8;
        eye.ty = Math.random() * 0.8 - 0.4;
        eye.nextLook = now + 900 + Math.random() * 2000;
      }
      const k = 1 - Math.exp(-dt * 14);
      eye.x += (eye.tx - eye.x) * k;
      eye.y += (eye.ty - eye.y) * k;
      draw();
    };

    const watch = (e: PointerEvent) => {
      if (!visible) return;
      const b = cv.getBoundingClientRect();
      eye.tx = clamp((e.clientX - b.left - b.width / 2) / (window.innerWidth / 2), -1, 1);
      eye.ty = clamp((e.clientY - b.top - b.height / 2) / (window.innerHeight / 2), -1, 1);
      eye.nextLook = performance.now() + 1800;
    };

    size();
    draw();
    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(cv);
    // only animate while the card is on screen
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(id);
      if (visible && !reduce) id = requestAnimationFrame(tick);
    });
    io.observe(cv);
    window.addEventListener('pointermove', watch, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', watch);
    };
  }, [reduce]);

  return (
    <div className="vis vis-eyes">
      <canvas ref={ref} role="img" aria-label="A pair of eyes drawn in text characters" />
    </div>
  );
}
