export interface Point {
  x: number;
  y: number;
}

export function lerpPoint(current: Point, target: Point, factor = 0.14): Point {
  const clampedFactor = Math.max(0, Math.min(1, factor));
  return {
    x: current.x + (target.x - current.x) * clampedFactor,
    y: current.y + (target.y - current.y) * clampedFactor,
  };
}

export function clampToViewport(
  point: Point,
  width: number,
  height: number,
): Point {
  return {
    x: Math.max(0, Math.min(width, point.x)),
    y: Math.max(0, Math.min(height, point.y)),
  };
}
