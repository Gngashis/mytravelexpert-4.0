import React, { useEffect, useRef, useState } from 'react';

export type HimalayanHoloMaterialType =
  | 'obsidian-aurora'
  | 'antique-gold'
  | 'champagne-pearl'
  | 'bronze-ridge';

interface HimalayanHoloShaderProps {
  material?: HimalayanHoloMaterialType;
  intensity?: number;
  opacity?: number;
  className?: string;
  staticOnly?: boolean;
}

/**
 * HimalayanHoloShader — Genuine Lazy-Loaded WebGL GLSL Shader Surface
 *
 * Implements a restrained thin-film interference shader calibrated to luxury
 * Himalayan minerals (obsidian, antique gold, champagne, alpine bronze, and subtle aurora teal).
 * Suspends rendering automatically when offscreen or hidden.
 */
export const HimalayanHoloShader: React.FC<HimalayanHoloShaderProps> = ({
  material = 'obsidian-aurora',
  intensity = 1.0,
  opacity = 0.65,
  className = '',
  staticOnly = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || staticOnly) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setFallback(true);
      return;
    }

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power'
      });
    } catch {
      setFallback(true);
      return;
    }

    if (!gl) {
      setFallback(true);
      return;
    }

    const vertexSource = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fragmentSource = `
      precision mediump float;
      varying vec2 v_uv;
      uniform float u_time;
      uniform vec2 u_pointer;
      uniform float u_intensity;
      uniform int u_palette;

      void main() {
        vec2 p = (v_uv - 0.5) * vec2(1.2, 1.0);
        float dome = max(0.1, 1.0 - dot(p, p) * 0.65);
        vec3 normal = normalize(vec3(p * 1.5, sqrt(dome)));
        vec3 viewDir = normalize(vec3((u_pointer - 0.5) * 1.3, 1.15));

        float facing = max(0.0, dot(normal, viewDir));
        float fresnel = pow(1.0 - facing, 2.6);

        float wave = dot(normal, viewDir) * 6.5 + v_uv.x * 2.2 + v_uv.y * 1.6 + u_time * 0.08;
        float band = smoothstep(0.25, 0.85, 0.5 + 0.5 * sin(wave));
        float dirGlow = pow(max(0.0, 1.0 - length(v_uv - u_pointer) * 1.35), 4.5);

        // Palettes
        vec3 baseCol;
        vec3 midCol;
        vec3 highCol;
        vec3 rimCol;

        if (u_palette == 1) {
          // antique-gold
          baseCol = vec3(0.08, 0.07, 0.05);
          midCol  = vec3(0.78, 0.61, 0.33);
          highCol = vec3(0.96, 0.90, 0.78);
          rimCol  = vec3(0.66, 0.44, 0.24);
        } else if (u_palette == 2) {
          // champagne-pearl
          baseCol = vec3(0.10, 0.10, 0.09);
          midCol  = vec3(0.91, 0.84, 0.72);
          highCol = vec3(0.98, 0.96, 0.92);
          rimCol  = vec3(0.82, 0.88, 0.85);
        } else if (u_palette == 3) {
          // bronze-ridge
          baseCol = vec3(0.07, 0.05, 0.04);
          midCol  = vec3(0.66, 0.38, 0.18);
          highCol = vec3(0.92, 0.72, 0.48);
          rimCol  = vec3(0.48, 0.28, 0.14);
        } else {
          // obsidian-aurora (default)
          baseCol = vec3(0.03, 0.05, 0.05);
          midCol  = vec3(0.16, 0.42, 0.38);
          highCol = vec3(0.82, 0.72, 0.52);
          rimCol  = vec3(0.22, 0.55, 0.50);
        }

        vec3 color = mix(baseCol, midCol, band * 0.7);
        color = mix(color, highCol, dirGlow * 0.75 + band * 0.35);
        color = mix(color, rimCol, fresnel * 0.45);

        float alpha = (0.04 + band * 0.08 + fresnel * 0.12 + dirGlow * 0.24) * u_intensity;
        gl_FragColor = vec4(color * alpha, alpha);
      }
    `;

    const compileShader = (type: number, src: string) => {
      const shader = gl!.createShader(type);
      if (!shader) return null;
      gl!.shaderSource(shader, src);
      gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
        gl!.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, vertexSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setFallback(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      setFallback(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      setFallback(true);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.useProgram(prog);

    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uPointer = gl.getUniformLocation(prog, 'u_pointer');
    const uIntensity = gl.getUniformLocation(prog, 'u_intensity');
    const uPalette = gl.getUniformLocation(prog, 'u_palette');

    const paletteIdx =
      material === 'antique-gold'
        ? 1
        : material === 'champagne-pearl'
        ? 2
        : material === 'bronze-ridge'
        ? 3
        : 0;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let rafId = 0;
    let inView = false;
    let lastTime = 0;

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl!.viewport(0, 0, w, h);
      }
    };

    const render = (now: number) => {
      rafId = 0;
      if (!inView || document.visibilityState !== 'visible') return;

      // Throttle to ~30 FPS
      if (now - lastTime < 32) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastTime = now;

      handleResize();
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);

      gl!.useProgram(prog);
      gl!.uniform1f(uTime, now * 0.001);
      gl!.uniform2f(uPointer, pointerRef.current.x, 1.0 - pointerRef.current.y);
      gl!.uniform1f(uIntensity, intensity);
      gl!.uniform1i(uPalette, paletteIdx);

      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !rafId) {
          rafId = requestAnimationFrame(render);
        } else if (!inView && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(container);

    const handlePointer = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerRef.current = {
        x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
      };
    };

    window.addEventListener('pointermove', handlePointer, { passive: true });
    handleResize();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointer);
      gl!.deleteBuffer(buffer);
      gl!.deleteProgram(prog);
      const loseContext = gl!.getExtension('WEBGL_lose_context');
      loseContext?.loseContext();
    };
  }, [material, intensity, staticOnly]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ opacity }}
    >
      {fallback ? (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(200,155,84,0.12),transparent_70%)]" />
      ) : (
        <canvas ref={canvasRef} className="h-full w-full object-cover" />
      )}
    </div>
  );
};
