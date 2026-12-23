import { useEffect, useRef, type KeyboardEvent } from 'react';
import './BikeStage.css';

const FRAME_COUNT = 120;
const FRAME_W = 1920;
const FRAME_H = 1080;
/**
 * The car fills only part of each 1920x1080 frame, wherever it turns. Drawing just this
 * region (x 6.5%-89.5%, y 26%-90%) lets it fill the stage the way the bike does.
 */
const CROP = { x: 0.065, y: 0.26, w: 0.83, h: 0.64 };
const CROP_ASPECT = (CROP.w * FRAME_W) / (CROP.h * FRAME_H);
const PRELOAD_CONCURRENCY = 6;

const framePath = (index: number) =>
  `/car-sequence/car_${String(index + 1).padStart(4, '0')}.png`;

const isReady = (image?: HTMLImageElement | null): image is HTMLImageElement =>
  !!image && image.complete && image.naturalWidth > 0;

const wrap = (value: number) => ((value % FRAME_COUNT) + FRAME_COUNT) % FRAME_COUNT;

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface CarStageProps {
  className?: string;
  /** Idle rotation in frames per second. 0 keeps the car still. */
  speed?: number;
  /** Starting angle, as a frame index. */
  startFrame?: number;
  /** Car width as a fraction of the stage width. */
  scale?: number;
  cx?: number;
  cy?: number;
}

/**
 * The rendered car as a self-contained stage, behaving like BikeStage: it idles in a slow
 * loop, can be grabbed and turned, and carries the release velocity forward before settling.
 * Frames belong to this instance and are released when it unmounts.
 */
const CarStage = ({
  className = '',
  speed = 10,
  startFrame = 0,
  scale = 1,
  cx = 0.5,
  cy = 0.5,
}: CarStageProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const frames: (HTMLImageElement | null)[] = new Array(FRAME_COUNT).fill(null);
    const idleSpeed = prefersReducedMotion() ? 0 : speed;

    let position = startFrame;
    let velocity = idleSpeed;
    let dragging = false;
    let lastPointerX = 0;
    let lastPointerTime = 0;
    let visible = true;
    let raf = 0;
    let lastTick = 0;
    let disposed = false;
    let firstDrawn = false;

    const nearest = (index: number) => {
      const target = wrap(Math.round(index));
      for (let offset = 0; offset < FRAME_COUNT; offset++) {
        const before = frames[wrap(target - offset)];
        if (isReady(before)) return before;
        const after = frames[wrap(target + offset)];
        if (isReady(after)) return after;
      }
      return null;
    };

    const render = () => {
      const ctx = canvas.getContext('2d');
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (!ctx || !cssW || !cssH) return;

      const image = nearest(position);
      if (!image) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelW = Math.round(cssW * dpr);
      const pixelH = Math.round(cssH * dpr);
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Fit inside the stage in both directions so the car is never clipped.
      const width = Math.min(cssW * scale, cssH * 0.94 * CROP_ASPECT);
      const height = width / CROP_ASPECT;
      ctx.drawImage(
        image,
        CROP.x * FRAME_W,
        CROP.y * FRAME_H,
        CROP.w * FRAME_W,
        CROP.h * FRAME_H,
        cssW * cx - width / 2,
        cssH * cy - height / 2,
        width,
        height,
      );

      if (!firstDrawn) {
        firstDrawn = true;
        canvas.classList.add('is-ready');
      }
    };

    const tick = (time: number) => {
      raf = 0;
      if (disposed || !visible || document.hidden) return;

      const dt = Math.min((time - lastTick) / 1000, 0.05);
      lastTick = time;

      if (!dragging) {
        velocity += (idleSpeed - velocity) * (1 - Math.exp(-dt * 2.2));
        position = wrap(position + velocity * dt);
      }

      render();

      if (dragging || Math.abs(velocity) > 0.05 || idleSpeed !== 0) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (raf || disposed) return;
      lastTick = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      velocity = 0;
      lastPointerX = event.clientX;
      lastPointerTime = event.timeStamp;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('is-dragging');
      wake();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const framesPerPixel = FRAME_COUNT / (canvas.clientWidth * 1.5);
      const dx = event.clientX - lastPointerX;
      const dt = Math.max(event.timeStamp - lastPointerTime, 1) / 1000;
      position = wrap(position - dx * framesPerPixel);
      velocity = velocity * 0.6 + ((-dx * framesPerPixel) / dt) * 0.4;
      lastPointerX = event.clientX;
      lastPointerTime = event.timeStamp;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      canvas.releasePointerCapture(event.pointerId);
      canvas.classList.remove('is-dragging');
      if (event.timeStamp - lastPointerTime > 90) velocity = 0;
      velocity = Math.max(-FRAME_COUNT, Math.min(FRAME_COUNT, velocity));
      wake();
    };

    const onKeyDown = (event: KeyboardEvent | globalThis.KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      position = wrap(position + (event.key === 'ArrowRight' ? 3 : -3));
      render();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    observer.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden) wake();
    };
    const onResize = () => render();

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize);

    const loadFrame = (index: number) =>
      new Promise<void>((resolve) => {
        const image = new Image();
        image.decoding = 'async';
        image.onload = () => {
          if (!disposed) frames[index] = image;
          resolve();
        };
        image.onerror = () => resolve(); // a missing frame falls back to its neighbour
        image.src = framePath(index);
      });

    // The frame the stage starts on loads first, then the rest a few at a time.
    const first = wrap(Math.round(startFrame));
    void loadFrame(first).then(async () => {
      if (disposed) return;
      render();
      wake();
      let next = 0;
      const worker = async () => {
        while (!disposed && next < FRAME_COUNT) {
          const index = next++;
          if (index !== first) await loadFrame(index);
        }
      };
      await Promise.all(Array.from({ length: PRELOAD_CONCURRENCY }, worker));
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      frames.fill(null);
    };
  }, [speed, startFrame, scale, cx, cy]);

  return (
    <canvas
      ref={canvasRef}
      className={`bike-stage ${className}`}
      role="img"
      tabIndex={0}
      aria-label="3D render of a car. Drag, or use the left and right arrow keys, to turn it."
    />
  );
};

export default CarStage;
