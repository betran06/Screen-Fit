import type { Product } from '@/types/product'

export interface DisplaySpecs {
  widthMm: number
  heightMm: number
  widthCm: number
  heightCm: number
  resolution: { width: number; height: number }
  moduleCount: number
  weightKg: number
  powerW: number
  areaM2: number
  aspectRatio: number
  pixelPitchMm: number
  minimumViewingDistanceM: number
  comfortableViewingDistanceM: { min: number; max: number }
  exceedsWall: boolean
}

export const VIEWING_DISTANCE_HEURISTIC = { minimumMultiplier: 1, comfortableMinMultiplier: 2.5, comfortableMaxMultiplier: 4 } as const

export function calculateDisplaySpecs(product: Product, cols: number, rows: number, wallSizeCm: { width: number; height: number }, pixelPitchMm: number): DisplaySpecs {
  if (!Number.isInteger(cols) || cols < 1 || !Number.isInteger(rows) || rows < 1) throw new RangeError('Kolom dan baris harus bilangan bulat minimal 1.')
  if (!Number.isFinite(wallSizeCm.width) || wallSizeCm.width <= 0 || !Number.isFinite(wallSizeCm.height) || wallSizeCm.height <= 0) throw new RangeError('Ukuran dinding harus lebih besar dari 0 cm.')
  if (!Number.isFinite(product.moduleWidthMm) || product.moduleWidthMm <= 0 || !Number.isFinite(product.moduleHeightMm) || product.moduleHeightMm <= 0 || product.moduleResolution.w <= 0 || product.moduleResolution.h <= 0 || pixelPitchMm <= 0) throw new RangeError('Spesifikasi modul produk tidak valid.')

  const moduleCount = cols * rows
  const widthMm = cols * product.moduleWidthMm
  const heightMm = rows * product.moduleHeightMm
  return {
    widthMm,
    heightMm,
    widthCm: widthMm / 10,
    heightCm: heightMm / 10,
    resolution: { width: cols * product.moduleResolution.w, height: rows * product.moduleResolution.h },
    moduleCount,
    weightKg: moduleCount * product.weightKg,
    powerW: moduleCount * product.powerW,
    areaM2: (widthMm / 1000) * (heightMm / 1000),
    aspectRatio: widthMm / heightMm,
    pixelPitchMm,
    minimumViewingDistanceM: pixelPitchMm * VIEWING_DISTANCE_HEURISTIC.minimumMultiplier,
    comfortableViewingDistanceM: { min: pixelPitchMm * VIEWING_DISTANCE_HEURISTIC.comfortableMinMultiplier, max: pixelPitchMm * VIEWING_DISTANCE_HEURISTIC.comfortableMaxMultiplier },
    exceedsWall: widthMm / 10 > wallSizeCm.width || heightMm / 10 > wallSizeCm.height,
  }
}
