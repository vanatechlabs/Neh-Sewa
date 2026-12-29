"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const VERTEX = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const NOISE = `
precision highp float;
varying vec2 uv;
uniform float t;
uniform float ratio;
float hash(vec2 v) { v = fract(v * vec2(123.34, 456.21)); v += dot(v, v + 45.32); return fract(v.x * v.y); }
float noise(vec2 v) {
  vec2 i = floor(v), f = fract(v);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 v) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * noise(v); v = v * 2.03 + 17.1; a *= 0.5; }
  return s;
}`;

export type AirKind = "steam" | "mist" | "dust";

const FRAGMENTS: Record<AirKind, string> = {
  // Layered noise, bent by more noise and moved upwards: thin curling wisps that thin out as they rise.
  steam: `${NOISE}
void main() {
  vec2 v = vec2(uv.x * ratio * 2.6, uv.y * 1.7 - t * 0.26);
  float spread = 0.5 + uv.y * 1.6;
  vec2 bend = vec2(fbm(v + vec2(0.0, -t * 0.12)), fbm(v + vec2(5.2, 1.3 - t * 0.1))) - 0.5;
  float n = fbm(v * vec2(1.5, 0.8) + bend * 2.4 * spread);
  float wisps = smoothstep(0.46, 0.78, n);
  float mask = smoothstep(0.0, 0.18, uv.y) * smoothstep(1.0, 0.35, uv.y)
    * smoothstep(0.0, 0.3, uv.x) * smoothstep(1.0, 0.7, uv.x);
  float a = wisps * mask * 0.44;
  gl_FragColor = vec4(vec3(1.0, 0.95, 0.88) * a, a);
}`,
  // Two wide banks of winter fog sliding sideways at different speeds.
  mist: `${NOISE}
void main() {
  vec2 v = vec2(uv.x * ratio * 0.9, uv.y * 2.4);
  float bend = fbm(v * 0.8 + vec2(-t * 0.05, t * 0.03));
  float back = fbm(v + vec2(-t * 0.09, bend * 1.3));
  float front = fbm(v * 1.7 + vec2(-t * 0.17 + 9.0, bend * 1.6));
  float fog = smoothstep(0.36, 0.72, back) * 0.6 + smoothstep(0.42, 0.75, front) * 0.5;
  float mask = smoothstep(0.0, 0.55, uv.y) * smoothstep(1.0, 0.75, uv.y);
  float a = fog * mask * 0.46;
  gl_FragColor = vec4(vec3(0.9, 0.94, 1.0) * a, a);
}`,
  // Specks of dust floating through slanted morning light.
  dust: `${NOISE}
float motes(vec2 v, float size) {
  vec2 cell = floor(v), f = fract(v) - 0.5;
  float r = hash(cell), q = hash(cell + 31.7);
  vec2 at = vec2(sin(t * (0.25 + r * 0.4) + r * 40.0), cos(t * (0.2 + q * 0.35) + q * 40.0)) * 0.3;
  float twinkle = 0.45 + 0.55 * sin(t * (0.5 + q) + r * 60.0);
  return smoothstep(size * (0.5 + q), 0.0, length(f - at)) * twinkle * step(0.45, r);
}
void main() {
  vec2 v = vec2(uv.x * ratio, uv.y);
  float slant = v.x + v.y * -0.75;
  float beams = smoothstep(0.4, 0.8, fbm(vec2(slant * 3.2 + t * 0.03, t * 0.05)));
  float light = beams * smoothstep(0.1, 1.0, uv.y) * smoothstep(0.1, 0.9, uv.x);
  vec2 drift = vec2(-t * 0.018, -t * 0.012);
  float specks = motes((v + drift) * 9.0, 0.07) * 0.9
    + motes((v + drift * 1.7) * 5.0 + 3.0, 0.06)
    + motes((v + drift * 0.6) * 16.0 + 7.0, 0.09) * 0.6;
  float a = clamp(light * 0.38 + max(specks, 0.0) * (0.45 + light * 0.5), 0.0, 1.0)
    * smoothstep(0.0, 0.3, uv.y);
  gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * a, a);
}`,
};

/** Canvas width cap: steam and mist are soft and can be stretched, dust needs finer pixels. */
const MAX_WIDTH: Record<AirKind, number> = { steam: 420, mist: 420, dust: 1100 };

/** Moving air over a hero photo: steam, winter mist or sunlit dust. Shows nothing without motion or WebGL. */
export function PhotoAir({ kind, className }: { kind: AirKind; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const canvas = ref.current;
        const gl = canvas?.getContext("webgl", { premultipliedAlpha: true, antialias: false });
        if (!canvas || !gl) return;

        const program = gl.createProgram();
        for (const [type, source] of [
          [gl.VERTEX_SHADER, VERTEX],
          [gl.FRAGMENT_SHADER, FRAGMENTS[kind]],
        ] as const) {
          const shader = gl.createShader(type);
          if (!shader) return;
          gl.shaderSource(shader, source);
          gl.compileShader(shader);
          gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
        gl.useProgram(program);

        // One triangle that covers the whole canvas.
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, "p");
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        const time = gl.getUniformLocation(program, "t");
        const ratio = gl.getUniformLocation(program, "ratio");

        // A small canvas stretched by CSS looks the same and stays cheap.
        const resize = new ResizeObserver(([entry]) => {
          const { width, height } = entry.contentRect;
          if (!width || !height) return;
          const scale = Math.min(kind === "dust" ? 1 : 0.5, MAX_WIDTH[kind] / width);
          canvas.width = Math.round(width * scale);
          canvas.height = Math.round(height * scale);
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.uniform1f(ratio, width / height);
        });
        resize.observe(canvas);

        let visible = true;
        const watch = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
        watch.observe(canvas);

        const draw = (now: number) => {
          if (!visible) return;
          gl.uniform1f(time, now + 20);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        gsap.ticker.add(draw);
        gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 2 });

        return () => {
          gsap.ticker.remove(draw);
          resize.disconnect();
          watch.disconnect();
          gl.deleteBuffer(buffer);
          gl.deleteProgram(program);
        };
      });
    },
    { scope: ref, dependencies: [kind] },
  );

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none absolute mix-blend-screen", className)}
    />
  );
}
