import { describe, expect, it } from 'vitest'
import { applyHomography, computeHomography, invertHomography } from '../src/lib/geometry/homography'
import { createWallCorners } from '../src/lib/geometry/scale'
describe('homography', () => {
  const source = createWallCorners(400, 250)
  const destination = [{ x: 120, y: 80 }, { x: 920, y: 115 }, { x: 870, y: 620 }, { x: 165, y: 590 }]
  it('maps the wall corners to calibrated photo corners', () => {
    const transform = computeHomography(source, destination)
    source.forEach((point, index) => { const mapped = applyHomography(transform, point); expect(mapped.x).toBeCloseTo(destination[index].x, 7); expect(mapped.y).toBeCloseTo(destination[index].y, 7) })
  })
  it('round-trips points through the transform and inverse', () => {
    const transform = computeHomography(source, destination), inverse = invertHomography(transform)
    for (const point of [{ x: 30, y: 70 }, { x: 200, y: 125 }, { x: 350, y: 210 }]) { const roundTrip = applyHomography(inverse, applyHomography(transform, point)); expect(roundTrip.x).toBeCloseTo(point.x, 7); expect(roundTrip.y).toBeCloseTo(point.y, 7) }
  })
  it('rejects crossed or collinear calibration points', () => {
    expect(() => computeHomography(source, [{ x: 0, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }, { x: 2, y: 0 }])).toThrow(/segi empat cembung/)
    expect(() => computeHomography(source, [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 2 }])).toThrow(/segi empat cembung/)
  })
})
