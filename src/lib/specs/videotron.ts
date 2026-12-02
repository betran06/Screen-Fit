import type { Product } from '@/types/product'
import { calculateDisplaySpecs } from './common'

export function calculateVideotronSpecs(product: Product, cols: number, rows: number, wallSizeCm: { width: number; height: number }) {
  if (product.type !== 'videotron') throw new TypeError('Produk harus bertipe videotron.')
  const effectivePixelPitchMm = product.pixelPitchMm ?? product.moduleWidthMm / product.moduleResolution.w
  return calculateDisplaySpecs(product, cols, rows, wallSizeCm, effectivePixelPitchMm)
}
