import type { Product } from '@/types/product'
import { calculateDisplaySpecs } from './common'

export function calculateVideowallSpecs(product: Product, cols: number, rows: number, wallSizeCm: { width: number; height: number }) {
  if (product.type !== 'videowall') throw new TypeError('Produk harus bertipe videowall.')
  const effectivePixelPitchMm = product.moduleWidthMm / product.moduleResolution.w
  return calculateDisplaySpecs(product, cols, rows, wallSizeCm, effectivePixelPitchMm)
}
