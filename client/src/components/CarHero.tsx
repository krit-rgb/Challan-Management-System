import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import './CarHero.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** One full 360-degree turn, rendered in Blender. Frames are car_0001 to car_0120. */
export const CAR_FRAME_COUNT = 120;
const LAST_FRAME = CAR_FRAME_COUNT - 1;
/** Frames are 1920x1080 and uncropped. */
const FRAME_WIDTH = 1920;
const FRAME_HEIGHT = 1080;
/** How many frames are fetched at once after the first one. */
const PRELOAD_CONCURRENCY = 6;

const framePath = (index: number) =>
  `/car-sequence/car_${String(index + 1).padStart(4, '0')}.png`;

const clampFrame = (value: number) =>
  Number.isFinite(value) ? Math.min(LAST_FRAME, Math.max(0, Math.round(value))) : 0;

const isReady = (image?: HTMLImageElement | null): image is HTMLImageElement =>
  !!image && image.complete && image.naturalWidth > 0;

/** The requested frame if it has loaded, otherwise the closest one that has. */
const nearestLoaded = (frames: (HTMLImageElement | null)[], index: number) => {
  for (let offset = 0; offset <= LAST_FRAME; offset++) {
    const before = frames[index - offset];
    if (isReady(before)) return before;
    const after = frames[index + offset];
    if (isReady(after)) return after;
  }
  return null;
};

/** Handle for a parent that drives the rotation itself (progress 0 to 1 is one full turn). */
export interface CarHeroHandle {
  setProgress: (progress: number) => void;
}

interface CarHeroProps {
  className?: string;
  /** Accessible description of the canvas. */
  label?: string;
  /**
   * Element (or selector) whose scroll range drives the rotation.
   * Defaults to the component's own wrapper.
   */
  trigger?: gsap.DOMTarget;
  /** ScrollTrigger start and end. Defaults cover the time the car is on screen. */
  start?: string | number;
  end?: string | number;
  /** `true` follows the scrollbar exactly, a number adds that many seconds of smoothing. */
  scrub?: boolean | number;
  /**
   * When false the component creates no ScrollTrigger of its own and the parent
   * drives it through `controlRef`. Defaults to true.
   */
  scroll?: boolean;
  controlRef?: RefObject<CarHeroHandle | null>;
  /** Milliseconds to wait before fetching frames 2 to 120 (the first loads at once). */
  preloadDelay?: number;
  /** Called once the first frame has been drawn. */
  onReady?: () => void;
  /** Called once if the first frame fails to load. */
  onError?: () => void;
}

export default function CarHero({
  className,
  label = 'A car turning through a full rotation as you scroll',
  trigger,
  start = 'top bottom',
  end = 'bottom top',
  scrub = 0.45,
  scroll = true,
  controlRef,
  preloadDelay = 0,
  onReady,
  onError,
}: CarHeroProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Latest callbacks, so changing them never rebuilds the ScrollTrigger.
  const callbacks = useRef({ onReady, onError });
  useEffect(() => {
    callbacks.current = { onReady, onError };
  });

  useGSAP(
    () => {
      const wrap = wrapRef.current;
      const canvas = canvasRef.current;
      if (!wrap || !canvas) return;

      const frames: (HTMLImageElement | null)[] = new Array(CAR_FRAME_COUNT).fill(null);
      const state = { frame: 0 };
      let disposed = false;
      let drawn = -1;
      let drawnW = 0;
      let drawnH = 0;
      let announced = false;

      const draw = (force = false) => {
        const ctx = canvas.getContext('2d');
        const cssW = canvas.clientWidth;
        const cssH = canvas.clientHeight;
        if (!ctx || !cssW || !cssH) return;

        const target = clampFrame(state.frame);
        const image = nearestLoaded(frames, target);
        if (!image) return;

        // Skip identical repaints during scrubbing; a later-arriving neighbour still repaints.
        const key = frames[target] === image ? target : -2;
        if (!force && key === drawn && cssW === drawnW && cssH === drawnH) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const pixelW = Math.round(cssW * dpr);
        const pixelH = Math.round(cssH * dpr);
        if (canvas.width !== pixelW || canvas.height !== pixelH) {
          canvas.width = pixelW;
          canvas.height = pixelH;
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // Clearing first keeps the transparent background of every frame.
        ctx.clearRect(0, 0, cssW, cssH);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Contain-fit, so the frame is never stretched.
        const scale = Math.min(cssW / FRAME_WIDTH, cssH / FRAME_HEIGHT);
        const w = FRAME_WIDTH * scale;
        const h = FRAME_HEIGHT * scale;
        ctx.drawImage(image, (cssW - w) / 2, (cssH - h) / 2, w, h);

        drawn = key;
        drawnW = cssW;
        drawnH = cssH;

        if (!announced) {
          announced = true;
          canvas.classList.add('is-ready');
          callbacks.current.onReady?.();
        }
      };

      const loadFrame = (index: number) =>
        new Promise<void>((resolve) => {
          const image = new Image();
          image.decoding = 'async';
          image.onload = () => {
            if (disposed) return resolve();
            frames[index] = image;
            // Repaint only if this frame is the one currently wanted.
            if (index === clampFrame(state.frame) || !announced) draw();
            resolve();
          };
          image.onerror = () => resolve(); // a missing frame falls back to its neighbour
          image.src = framePath(index);
        });

      const preload = async () => {
        await loadFrame(0);
        if (disposed) return;
        if (!frames[0]) {
          canvas.classList.add('is-failed');
          callbacks.current.onError?.();
          return;
        }

        if (preloadDelay > 0) {
          await new Promise<void>((resolve) => window.setTimeout(resolve, preloadDelay));
          if (disposed) return;
        }

        // Then the rest, a few at a time, so the first paint is not starved.
        let next = 1;
        const worker = async () => {
          while (!disposed && next < CAR_FRAME_COUNT) {
            await loadFrame(next++);
          }
        };
        await Promise.all(Array.from({ length: PRELOAD_CONCURRENCY }, worker));
      };
      void preload();

      const resizeObserver = new ResizeObserver(() => draw());
      resizeObserver.observe(canvas);

      if (controlRef) {
        controlRef.current = {
          setProgress: (progress) => {
            state.frame = clampFrame(progress * LAST_FRAME);
            draw();
          },
        };
      }

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (!scroll) return;
        const tween = gsap.to(state, {
          frame: LAST_FRAME,
          ease: 'none',
          onUpdate: () => draw(),
          scrollTrigger: {
            trigger: trigger ?? wrap,
            start,
            end,
            scrub,
          },
        });
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        // A still first frame; nothing is scrubbed.
        state.frame = 0;
      });

      return () => {
        disposed = true;
        resizeObserver.disconnect();
        mm.revert();
        if (controlRef) controlRef.current = null;
        // Stop in-flight downloads from holding on to this instance.
        frames.fill(null);
      };
    },
    { scope: wrapRef, dependencies: [trigger, start, end, scrub, scroll, preloadDelay] },
  );

  return (
    <div ref={wrapRef} className={['car-hero', className].filter(Boolean).join(' ')}>
      <canvas ref={canvasRef} className="car-hero-canvas" role="img" aria-label={label} />
    </div>
  );
}
