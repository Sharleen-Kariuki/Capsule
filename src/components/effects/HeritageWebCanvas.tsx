// Renders a continuous, cursor-reactive domain-warped contour field in warm parchment, terracotta and sage hues behind the hero
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../../../hooks/useMotionPrimitives";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = vec2(uv.x * aspect, uv.y) * 2.6;

    // Cursor gravitational ripple
    vec2 mouseP = vec2(u_mouse.x * aspect, u_mouse.y) * 2.6;
    float dist = distance(p, mouseP);
    float ripple = exp(-dist * 2.4) * 0.35;

    float t = u_time * 0.14;
    vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t * 0.8));
    float f = fbm(p + 2.2 * q + ripple);

    // Topographic ridge lines inspired by Rift Valley contours & woven basketry
    float contour = smoothstep(0.46, 0.52, fract(f * 5.5)) -
                    smoothstep(0.52, 0.58, fract(f * 5.5));

    vec3 parchment = vec3(0.980, 0.969, 0.949);
    vec3 terracottaSoft = vec3(0.969, 0.902, 0.875);
    vec3 terracotta = vec3(0.651, 0.294, 0.165);
    vec3 forestSage = vec3(0.184, 0.365, 0.314);

    vec3 base = mix(parchment, terracottaSoft, smoothstep(0.25, 0.85, f));
    base = mix(base, forestSage, contour * 0.09);
    base = mix(base, terracotta, (contour * 0.14) + ripple * 0.28);

    // Soft vignette toward edges
    float edgeFade = smoothstep(1.15, 0.15, distance(uv, vec2(0.5, 0.45)));
    vec3 finalColor = mix(parchment, base, edgeFade);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export function HeritageWebGLCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, "u_resolution");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const mouseLoc = gl.getUniformLocation(program, "u_mouse");

    const mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        mouse.targetX = (e.clientX - rect.left) / rect.width;
        mouse.targetY = 1 - (e.clientY - rect.top) / rect.height;
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.floor(canvas.clientWidth * dpr);
      const height = Math.floor(canvas.clientHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let rafId = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(
        timeLoc,
        reducedMotion ? 0 : (now - startTime) * 0.001
      );
      gl.uniform2f(mouseLoc, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="hero-webgl-canvas"
      aria-hidden="true"
    />
  );
}