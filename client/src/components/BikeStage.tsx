import { useEffect, useRef, type KeyboardEvent } from 'react';
import {
  FRAME_ASPECT,
  FRAME_COUNT,
  loadBikeFrames,
  paintBike,
} from '../lib/bikeFrames';
import './BikeStage.css';

interface BikeStageProps {
  className?: string;
  /** Idle rotation in frames per second. 0 keeps the bike still. */
  speed?: number;
  /** Starting angle, as a frame index. */
  startFrame?: number;
  /** Bike width as a fraction of the stage width. */
  scale?: number;
  /** Bike centre, as fractions of the stage. */
  cx?: number;
  cy?: number;
  shadow?: string;
}

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The rendered motorcycle as a self-contained stage. It idles in a slow loop,
 * can be grabbed and turned, and carries the release velocity forward before
 * settling back into the idle rotation.
 */
const BikeStage = ({
  className = '',
  speed = 12,
  startFrame = 88,
  scale = 0.92,
  cx = 0.5,
  cy = 0.52,
  shadow,
}: BikeStageProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { frames, firstFrame } = loadBikeFrames();
    const reduced = prefersReducedMotion();
    const idleSpeed = reduced ? 0 : speed;

    let position = startFrame;
    let velocity = idleSpeed; // frames per second
    let dragging = false;
    let lastPointerX = 0;
    let lastPointerTime = 0;
    let visible = true;
    let raf = 0;
    let lastTick = 0;
    let disposed = false;

    const render = () => {
      // Fit inside the stage in both directions so the bike is never clipped.
      const width = Math.min(
        canvas.clientWidth * scale,
        canvas.clientHeight * 0.94 * FRAME_ASPECT,
      );
      paintBike(canvas, frames, { cx, cy, width, position, shadow });
    };

    const tick = (time: number) => {
      raf = 0;
      if (disposed || !visible || document.hidden) return;

      const dt = Math.min((time - lastTick) / 1000, 0.05);
      lastTick = time;

      if (!dragging) {
        // Ease the velocity back to the idle speed.
        velocity += (idleSpeed - velocity) * (1 - Math.exp(-dt * 2.2));
        position += velocity * dt;
        position = ((position % FRAME_COUNT) + FRAME_COUNT) % FRAME_COUNT;
      }

      render();

      // Stay awake only while something is moving.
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

      // A full turn takes about one and a half stage widths of travel.
      const framesPerPixel = FRAME_COUNT / (canvas.clientWidth * 1.5);
      const dx = event.clientX - lastPointerX;
      const dt = Math.max(event.timeStamp - lastPointerTime, 1) / 1000;

      position -= dx * framesPerPixel;
      position = ((position % FRAME_COUNT) + FRAME_COUNT) % FRAME_COUNT;

      // Smoothed release velocity, so a flick keeps its speed.
      velocity = velocity * 0.6 + (-dx * framesPerPixel / dt) * 0.4;
      lastPointerX = event.clientX;
      lastPointerTime = event.timeStamp;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      canvas.releasePointerCapture(event.pointerId);
      canvas.classList.remove('is-dragging');

      // Holding still before release means no throw.
      if (event.timeStamp - lastPointerTime > 90) velocity = 0;
      velocity = Math.max(-FRAME_COUNT, Math.min(FRAME_COUNT, velocity));
      wake();
    };

    const onKeyDown = (event: KeyboardEvent | globalThis.KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      position += event.key === 'ArrowRight' ? 3 : -3;
      position = ((position % FRAME_COUNT) + FRAME_COUNT) % FRAME_COUNT;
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

    // Frames stream in behind the first one, so start as soon as it is ready.
    firstFrame.then(() => {
      if (disposed) return;
      canvas.classList.add('is-ready');
      render();
      wake();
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
    };
  }, [speed, startFrame, scale, cx, cy, shadow]);

  return (
    <canvas
      ref={canvasRef}
      className={`bike-stage ${className}`}
      role="img"
      tabIndex={0}
      aria-label="3D render of a motorcycle. Drag, or use the left and right arrow keys, to turn it."
    />
  );
};

export default BikeStage;
