import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { Mesh, Program, Renderer, Texture, Triangle } from "ogl";

import { fragment, vertex } from "./shaders";

export type GlobeHandle = {
  /** Target spin in rad/s; the real speed eases toward it. Positive = westward. */
  setTargetSpeed: (radPerSec: number) => void;
  setGlow: (intensity: number) => void;
  setDim: (amount: number) => void;
  /** Vertical offset of the globe in CSS px (positive moves it down). */
  setOffsetY: (px: number) => void;
  /** Uniform scale of the globe, 1 = framed size. */
  setScale: (scale: number) => void;
  /** Jump to an absolute rotation in radians (used to match the poster frame). */
  setRotation: (radians: number) => void;
  /** The values last set, so a new controller can start from where the previous one left off. */
  getControls: () => { speed: number; glow: number; dim: number; offsetY: number; scale: number };
  /** Render one frame and return it as a data URL (used to produce the poster). */
  snapshot: (type?: string, quality?: number) => string | null;
};

type GlobeCanvasProps = {
  className?: string;
  /** Called after the first frame has been drawn. */
  onReady?: () => void;
  /** Called when WebGL 2 is unavailable or the context is lost. */
  onFallback?: () => void;
};

/** Opening frame shows the Atlantic with the Americas; the poster is captured at this rotation. */
export const INITIAL_ROTATION = -0.95;
const BASE_SPEED = 0.08;
const SPEED_SMOOTHING = 6;
const TILT = (23.4 * Math.PI) / 180;

// oklch tokens from the Phase 2 UI-SPEC, as sRGB.
// Land is the spec's pale green pulled down ~40% so the white wordmark stays legible on top of it.
const LAND: [number, number, number] = [0.44, 0.565, 0.41];
const OCEAN: [number, number, number] = [0.01, 0.045, 0.03];
const GLOW: [number, number, number] = [0.491, 0.945, 0.385];

function framing(width: number, height: number) {
  const mobile = width < 640;
  const radius = mobile ? width * 0.8 : Math.min(width * 0.4, height * 0.85);
  return { radius, centerY: height * (mobile ? 0.72 : 0.78) };
}

export const GlobeCanvas = forwardRef<GlobeHandle, GlobeCanvasProps>(function GlobeCanvas(
  { className, onReady, onFallback },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controls = useRef({
    targetSpeed: BASE_SPEED,
    glow: 1,
    dim: 1,
    offsetY: 0,
    scale: 1,
    rotation: null as number | null,
  });
  const snapshotRef = useRef<GlobeHandle["snapshot"]>(() => null);
  const callbacks = useRef({ onReady, onFallback });
  callbacks.current = { onReady, onFallback };

  useImperativeHandle(
    ref,
    () => ({
      setTargetSpeed: (v) => void (controls.current.targetSpeed = v),
      setGlow: (v) => void (controls.current.glow = v),
      setDim: (v) => void (controls.current.dim = v),
      setOffsetY: (v) => void (controls.current.offsetY = v),
      setScale: (v) => void (controls.current.scale = v),
      setRotation: (v) => void (controls.current.rotation = v),
      getControls: () => {
        const c = controls.current;
        return {
          speed: c.targetSpeed,
          glow: c.glow,
          dim: c.dim,
          offsetY: c.offsetY,
          scale: c.scale,
        };
      },
      snapshot: (type, quality) => snapshotRef.current(type, quality),
    }),
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new Renderer({ webgl: 2, alpha: true, dpr: Math.min(devicePixelRatio, 2) });
    const gl = renderer.gl;
    if (!renderer.isWebgl2) {
      callbacks.current.onFallback?.();
      return;
    }

    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.cssText = "display:block;width:100%;height:100%";
    container.appendChild(canvas);

    const texture = new Texture(gl, {
      wrapS: gl.REPEAT,
      wrapT: gl.CLAMP_TO_EDGE,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      generateMipmaps: false,
    });
    const image = new Image();
    let imageReady = false;
    image.onload = () => {
      texture.image = image;
      imageReady = true;
    };
    image.src = "/globe/earth-mask.webp";

    const program = new Program(gl, {
      vertex,
      fragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uMask: { value: texture },
        uRes: { value: [1, 1] },
        uCenter: { value: [0, 0] },
        uRadius: { value: 1 },
        uRotation: { value: 0 },
        uTilt: { value: TILT },
        uGlow: { value: 1 },
        uDim: { value: 1 },
        uGridN: { value: 4 },
        uLand: { value: LAND },
        uOcean: { value: OCEAN },
        uGlowColor: { value: GLOW },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (width < 1 || height < 1) return;
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    let rotation = INITIAL_ROTATION;
    let speed = BASE_SPEED;
    let last = 0;
    let frame = 0;
    let visible = true;
    let ready = false;
    const render = (time: number) => {
      frame = 0;
      if (!visible || document.hidden) return;
      const dt = last ? Math.min((time - last) / 1000, 0.1) : 0;
      last = time;

      const c = controls.current;
      speed += (c.targetSpeed - speed) * (1 - Math.exp(-dt * SPEED_SMOOTHING));
      if (c.rotation !== null) {
        rotation = c.rotation;
        c.rotation = null;
      }
      rotation += speed * dt;

      draw();
      if (!ready && imageReady) {
        ready = true;
        callbacks.current.onReady?.();
      }
      frame = requestAnimationFrame(render);
    };

    function draw() {
      const c = controls.current;
      const dpr = renderer.dpr;
      const { width, height } = container!.getBoundingClientRect();
      const { radius, centerY } = framing(width, height);
      const u = program.uniforms;
      u["uRes"]!.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
      u["uRadius"]!.value = radius * c.scale * dpr;
      u["uCenter"]!.value = [(width / 2) * dpr, (centerY + c.offsetY) * dpr];
      u["uRotation"]!.value = rotation;
      u["uGlow"]!.value = c.glow;
      u["uDim"]!.value = c.dim;
      renderer.render({ scene: mesh });
    }

    snapshotRef.current = (type = "image/webp", quality = 0.8) => {
      const c = controls.current;
      if (c.rotation !== null) {
        rotation = c.rotation;
        c.rotation = null;
      }
      draw();
      return canvas.toDataURL(type, quality);
    };

    const start = () => {
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(render);
      }
    };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) start();
    });
    intersection.observe(container);
    const onVisibility = () => {
      if (!document.hidden) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      frame = 0;
      callbacks.current.onFallback?.();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    start();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      snapshotRef.current = () => null;
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <div ref={containerRef} className={className} aria-hidden="true" />;
});
