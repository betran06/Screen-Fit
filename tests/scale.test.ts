import { describe, expect, it } from 'vitest'
import { clampPlacementToWall, cmToMm, createWallCorners, mmToCm } from '../src/lib/geometry/scale'
describe('scale helpers', () => {
  it('converts centimeters and millimeters', () => { expect(cmToMm(100)).toBe(1000); expect(mmToCm(500)).toBe(50) })
  it('creates clockwise wall corners', () => { expect(createWallCorners(400, 250)).toEqual([{ x: 0, y: 0 }, { x: 400, y: 0 }, { x: 400, y: 250 }, { x: 0, y: 250 }]) })
  it('rejects non-positive wall dimensions', () => { expect(() => createWallCorners(0, 250)).toThrow(/lebih besar dari 0/); expect(() => createWallCorners(400, Number.NaN)).toThrow(/lebih besar dari 0/) })
  it('clamps a placement to the wall edges', () => { expect(clampPlacementToWall({ x: 390, y: -20 }, { width: 120, height: 80 }, { width: 400, height: 250 })).toEqual({ x: 280, y: 0 }) })
})
