/** A rendered 360-degree turn: one numbered image per frame. */
export interface Sequence {
  count: number;
  frameWidth: number;
  frameHeight: number;
  /** The part of each frame the stage draws, as fractions of the frame. */
  crop: { x: number; y: number; w: number; h: number };
  framePath: (index: number) => string;
}

const pad = (index: number) => String(index + 1).padStart(4, '0');

export const CAR_SEQUENCE: Sequence = {
  count: 120,
  frameWidth: 1920,
  frameHeight: 1080,
  // The car fills only part of each frame, wherever it turns.
  crop: { x: 0.065, y: 0.26, w: 0.83, h: 0.64 },
  framePath: (index) => `/car-sequence/car_${pad(index)}.png`,
};

/** Cropped to the bus's bounds by blender/tools/crop_bike_frames.py, which prints this size. */
export const TRUCK_SEQUENCE: Sequence = {
  count: 120,
  frameWidth: 922,
  frameHeight: 293,
  crop: { x: 0, y: 0, w: 1, h: 1 },
  framePath: (index) => `/truck-sequence/${pad(index)}.webp`,
};
