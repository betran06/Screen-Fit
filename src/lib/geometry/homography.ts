import type { Point } from '@/types/project'
export type Matrix3 = [[number, number, number], [number, number, number], [number, number, number]]
const EPSILON = 1e-10
function solveLinearSystem(matrix: number[][], values: number[]): number[] {
  const size = values.length
  const augmented = matrix.map((row, index) => [...row, values[index]])
  for (let column = 0; column < size; column += 1) {
    let pivot = column
    for (let row = column + 1; row < size; row += 1) if (Math.abs(augmented[row][column]) > Math.abs(augmented[pivot][column])) pivot = row
    if (Math.abs(augmented[pivot][column]) < EPSILON) throw new Error('Titik kalibrasi kolinear atau tidak valid. Atur ulang empat sudut dinding.')
    ;[augmented[column], augmented[pivot]] = [augmented[pivot], augmented[column]]
    const divisor = augmented[column][column]
    for (let index = column; index <= size; index += 1) augmented[column][index] /= divisor
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue
      const factor = augmented[row][column]
      for (let index = column; index <= size; index += 1) augmented[row][index] -= factor * augmented[column][index]
    }
  }
  return augmented.map((row) => row[size])
}
function validateQuadrilateral(points: Point[], label: string): void {
  const crosses = points.map((point, index) => {
    const next = points[(index + 1) % 4], after = points[(index + 2) % 4]
    return (next.x - point.x) * (after.y - next.y) - (next.y - point.y) * (after.x - next.x)
  })
  if (crosses.some((cross) => Math.abs(cross) < EPSILON) || !(crosses.every((cross) => cross > 0) || crosses.every((cross) => cross < 0))) throw new Error(`${label}: empat titik harus membentuk segi empat cembung tanpa titik kolinear.`)
}
export function computeHomography(src: Point[], dst: Point[]): Matrix3 {
  if (src.length !== 4 || dst.length !== 4 || [...src, ...dst].some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y))) throw new Error('Homography memerlukan tepat empat titik koordinat yang valid.')
  validateQuadrilateral(src, 'Titik sumber tidak valid')
  validateQuadrilateral(dst, 'Sudut dinding tidak valid atau urutannya salah')
  const equations: number[][] = [], values: number[] = []
  src.forEach(({ x, y }, index) => {
    const { x: u, y: v } = dst[index]
    equations.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); values.push(u)
    equations.push([0, 0, 0, x, y, 1, -v * x, -v * y]); values.push(v)
  })
  const [h11, h12, h13, h21, h22, h23, h31, h32] = solveLinearSystem(equations, values)
  return [[h11, h12, h13], [h21, h22, h23], [h31, h32, 1]]
}
export function applyHomography(matrix: Matrix3, point: Point): Point {
  const denominator = matrix[2][0] * point.x + matrix[2][1] * point.y + matrix[2][2]
  if (Math.abs(denominator) < EPSILON) throw new Error('Titik berada di luar area proyeksi homography.')
  return { x: (matrix[0][0] * point.x + matrix[0][1] * point.y + matrix[0][2]) / denominator, y: (matrix[1][0] * point.x + matrix[1][1] * point.y + matrix[1][2]) / denominator }
}
export function invertHomography(matrix: Matrix3): Matrix3 {
  const [[a,b,c],[d,e,f],[g,h,i]] = matrix
  const determinant = a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g)
  if (Math.abs(determinant) < EPSILON) throw new Error('Matriks homography tidak dapat dibalik.')
  const inverse = 1 / determinant
  return [[(e*i-f*h)*inverse,(c*h-b*i)*inverse,(b*f-c*e)*inverse],[(f*g-d*i)*inverse,(a*i-c*g)*inverse,(c*d-a*f)*inverse],[(d*h-e*g)*inverse,(b*g-a*h)*inverse,(a*e-b*d)*inverse]]
}
