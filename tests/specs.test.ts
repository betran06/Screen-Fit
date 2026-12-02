import { describe, expect, it } from 'vitest'
import productsData from '../src/data/products.json'
import { calculateVideotronSpecs } from '../src/lib/specs/videotron'
import { calculateVideowallSpecs } from '../src/lib/specs/videowall'
import type { Product } from '../src/types/product'

const products = productsData as Product[]
const videowall = products.find((product) => product.type === 'videowall')!
const videotron = products.find((product) => product.type === 'videotron')!

describe('display specifications', () => {
  it('calculates a 3x3 videowall from module values', () => {
    const specs = calculateVideowallSpecs(videowall, 3, 3, { width: 500, height: 300 })
    expect(specs).toMatchObject({ widthMm: 3630, heightMm: 2043, resolution: { width: 5760, height: 3240 }, moduleCount: 9, weightKg: 162, powerW: 1980, exceedsWall: false })
    expect(specs.areaM2).toBeCloseTo(7.41609)
    expect(specs.aspectRatio).toBeCloseTo(3630 / 2043)
    expect(specs.minimumViewingDistanceM).toBeCloseTo(1210 / 1920)
    expect(specs.comfortableViewingDistanceM.min).toBeCloseTo((1210 / 1920) * 2.5)
    expect(specs.comfortableViewingDistanceM.max).toBeCloseTo((1210 / 1920) * 4)
  })
  it('calculates a 1x1 videotron', () => {
    const specs = calculateVideotronSpecs(videotron, 1, 1, { width: 400, height: 250 })
    expect(specs).toMatchObject({ widthMm: 500, heightMm: 500, resolution: { width: 200, height: 200 }, moduleCount: 1, weightKg: 7.5, powerW: 350, areaM2: 0.25, aspectRatio: 1, pixelPitchMm: 2.5 })
  })
  it('calculates a 4x2 videotron and warns when it exceeds the wall', () => {
    const specs = calculateVideotronSpecs(videotron, 4, 2, { width: 180, height: 90 })
    expect(specs).toMatchObject({ widthMm: 2000, heightMm: 1000, resolution: { width: 800, height: 400 }, moduleCount: 8, weightKg: 60, powerW: 2800, areaM2: 2, aspectRatio: 2, exceedsWall: true })
  })
  it('rejects invalid configuration, wall dimensions, and product type', () => {
    expect(() => calculateVideowallSpecs(videowall, 0, 1, { width: 400, height: 250 })).toThrow(/bilangan bulat/)
    expect(() => calculateVideotronSpecs(videotron, 2, 1.5, { width: 400, height: 250 })).toThrow(/bilangan bulat/)
    expect(() => calculateVideotronSpecs(videotron, 1, 1, { width: 0, height: 250 })).toThrow(/lebih besar dari 0/)
    expect(() => calculateVideotronSpecs(videowall, 1, 1, { width: 400, height: 250 })).toThrow(/bertipe videotron/)
  })
})