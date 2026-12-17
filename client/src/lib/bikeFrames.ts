/**
 * The motorcycle is a 120-frame turntable (360 degrees) rendered from
 * blender/traffic_violation_hero_working1.blend with a transparent film at 2x
 * resolution, then cropped to the bike's bounds. The frames sit directly on
 * any surface and loop seamlessly.
 *
 * Frames are loaded once and shared by every page that shows the bike.
 */

export const FRAME_COUNT = 120;
/** Where the tyres meet the ground, as a fraction of the frame height. */
export const GROUND = 0.94;
export const FRAME_ASPECT = 1026 / 766;

const framePath = (index: number) =>
  `/bike-sequence/${String(index + 1).padStart(4, '0')}.webp`;

let frames: HTMLImageElement[] | null = null;
let firstFrame: Promise<void> | null = null;

export const loadBikeFrames = () => {
  if (!frames) {
    frames = Array.from({ length: FRAME_COUNT }, (_, index) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = framePath(index);
      return image;
    });

    firstFrame = frames[0].decode().catch(() => undefined);
  }

  return { frames, firstFrame: firstFrame as Promise<void> };
};

const isReady = (image?: HTMLImageElement) =>
  !!image && image.complete && image.naturalWidth > 0;

/** The requested frame if it has loaded, otherwise the closest one that has. */
export const nearestLoadedFrame = (
  images: HTMLImageElement[],
  index: number,
) => {
  const wrapped = ((Math.round(index) % FRAME_COUNT) + FRAME_COUNT) % FRAME_COUNT;

  for (let offset = 0; offset < FRAME_COUNT; offset++) {
    const before = images[(wrapped - offset + FRAME_COUNT) % FRAME_COUNT];
    if (isReady(before)) return before;

    const after = images[(wrapped + offset) % FRAME_COUNT];
    if (isReady(after)) return after;
  }

  return null;
};

export interface PaintOptions {
  /** Centre of the bike as a fraction of the canvas (0 to 1). */
  cx: number;
  cy: number;
  /** Rendered bike width in CSS pixels. */
  width: number;
  /** Position in the turntable. Fractions snap to the nearest frame. */
  position: number;
  /** Colour of the contact shadow under the bike. */
  shadow?: string;
}

/**
 * Draws the bike onto a canvas. The canvas is only resized when its CSS size
 * changes, because resizing clears it and is expensive to do every frame.
 */
export const paintBike = (
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
  { cx, cy, width, position, shadow = 'rgba(12, 15, 20, 0.34)' }: PaintOptions,
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cssW = canvas.clientWidth;
  const cssH = canvas.clientHeight;
  if (!cssW || !cssH) return;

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

  const first = nearestLoadedFrame(images, position);
  if (!first) return;

  const drawW = width;
  const drawH = width / FRAME_ASPECT;
  const x = cssW * cx - drawW / 2;
  const y = cssH * cy - drawH / 2;

  // Contact shadow, so the bike sits on the surface instead of floating.
  const shadowX = cssW * cx;
  const shadowY = y + drawH * GROUND;
  const gradient = ctx.createRadialGradient(shadowX, shadowY, 0, shadowX, shadowY, drawW * 0.42);
  gradient.addColorStop(0, shadow);
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.save();
  ctx.translate(shadowX, shadowY);
  ctx.scale(1, 0.16);
  ctx.translate(-shadowX, -shadowY);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(shadowX, shadowY, drawW * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.drawImage(first, x, y, drawW, drawH);
};
