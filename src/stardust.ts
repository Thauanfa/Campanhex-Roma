export interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  phase: number;
  tone: 'crimson' | 'ivory';
}

export function computeTwinkleAlpha(
  baseAlpha: number,
  phase: number,
  lifeRatio = 1,
): number {
  const pulse = 0.55 + 0.45 * Math.sin(phase);
  const clampedLife = Math.max(0, Math.min(1, lifeRatio));
  return Math.max(0, Math.min(1, baseAlpha * pulse * clampedLife));
}

export function stepSpark(spark: Spark, dtSeconds: number): Spark | null {
  const nextLife = spark.life + dtSeconds;
  if (nextLife >= spark.maxLife) {
    return null;
  }
  const damping = Math.pow(0.92, dtSeconds * 60);
  return {
    ...spark,
    x: spark.x + spark.vx * dtSeconds,
    y: spark.y + spark.vy * dtSeconds,
    vx: spark.vx * damping,
    vy: spark.vy * damping,
    life: nextLife,
    phase: spark.phase + dtSeconds * 7.5,
  };
}
