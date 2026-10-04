import { useEffect, useRef } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";

import "./SideRays.css";

const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragment = `
precision highp float;
uniform float iTime;
uniform vec2 iResolution;

float rayStrength(vec2 source, vec2 direction, vec2 coord, float seed) {
  vec2 toCoord = coord - source;
  float angle = dot(normalize(toCoord), direction);
  float shimmer = 0.6 + 0.4 * sin(angle * seed + iTime * 0.28);
  float distance = length(toCoord) / max(iResolution.x, iResolution.y);
  return shimmer * smoothstep(1.15, 0.0, distance);
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, iResolution.y - gl_FragCoord.y);
  vec2 source = vec2(iResolution.x * 1.08, -iResolution.y * 0.08);
  vec2 first = normalize(vec2(-0.74, 0.67));
  vec2 second = normalize(vec2(-0.92, 0.38));
  float one = rayStrength(source, first, coord, 19.7);
  float two = rayStrength(source, second, coord, 31.1);
  vec3 color = one * vec3(0.28, 0.63, 1.0) + two * vec3(0.47, 0.31, 0.95);
  float alpha = clamp(max(one, two) * 0.16, 0.0, 0.13);
  gl_FragColor = vec4(color * alpha, alpha);
}
`;

/** React Bits Side Rays, tuned as a subtle top-right hero light. */
export function SideRays() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const renderer = new Renderer({ alpha: true, dpr: Math.min(devicePixelRatio, 2) });
    const gl = renderer.gl;
    const canvas = gl.canvas;
    canvas.className = "side-rays-canvas";
    container.appendChild(canvas);
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        iTime: { value: 0 },
        iResolution: { value: new Float32Array([1, 1]) },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    const resize = () => {
      const bounds = container.getBoundingClientRect();
      renderer.setSize(Math.max(1, bounds.width), Math.max(1, bounds.height));
      program.uniforms.iResolution.value.set([gl.drawingBufferWidth, gl.drawingBufferHeight]);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    let frame = 0;
    let visible = true;
    const render = (time: number) => {
      if (!visible) return;
      program.uniforms.iTime.value = time / 1000;
      renderer.render({ scene: mesh });
      frame = requestAnimationFrame(render);
    };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(render);
      if (!visible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    intersection.observe(container);
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <div ref={containerRef} className="side-rays-container" aria-hidden="true" />;
}
