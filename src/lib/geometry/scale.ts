import type { Point } from '@/types/project'
export function cmToMm(valueCm: number): number { return valueCm * 10 }
export function mmToCm(valueMm: number): number { return valueMm / 10 }
export function createWallCorners(widthCm: number, heightCm: number): [Point, Point, Point, Point] {
  if (!Number.isFinite(widthCm) || !Number.isFinite(heightCm) || widthCm <= 0 || heightCm <= 0) throw new RangeError('Ukuran dinding harus lebih besar dari 0 cm.')
  return [{ x: 0, y: 0 }, { x: widthCm, y: 0 }, { x: widthCm, y: heightCm }, { x: 0, y: heightCm }]
}
