import { useEffect, useMemo, useState, type PointerEvent } from 'react'
import { applyHomography, computeHomography, invertHomography } from '@/lib/geometry/homography'
import { clampPlacementToWall, createWallCorners } from '@/lib/geometry/scale'
import { useEditorStore } from '@/store/editorStore'
import { productRepository } from '@/lib/products/productRepository'
import type { Point } from '@/types/project'
import type { Product } from '@/types/product'

export function ProductOverlay() {
  const [products, setProducts] = useState<Product[]>([])
  useEffect(() => { void productRepository.list().then(setProducts) }, [])
  const { photoUrl, photoSize, wallCorners, wallSizeCm, placements, setPlacementPosition } = useEditorStore()
  const placement = placements[0]
  const product = products.find((item) => item.id === placement?.productId)
  const widthCm = product && placement ? product.moduleWidthMm * placement.cols / 10 : 0
  const heightCm = product && placement ? product.moduleHeightMm * placement.rows / 10 : 0
  useEffect(() => {
    if (!placement || !product || widthCm > wallSizeCm.width || heightCm > wallSizeCm.height) return
    const bounded = clampPlacementToWall(placement.positionCm, { width: widthCm, height: heightCm }, wallSizeCm)
    if (bounded.x !== placement.positionCm.x || bounded.y !== placement.positionCm.y) setPlacementPosition(bounded)
  }, [placement?.positionCm.x, placement?.positionCm.y, widthCm, heightCm, wallSizeCm.width, wallSizeCm.height, setPlacementPosition])
  const projection = useMemo(() => {
    if (!photoUrl || !photoSize || !wallCorners || !placement || !product || wallSizeCm.width <= 0 || wallSizeCm.height <= 0) return { photoUrl: '', photoSize: null, polygon: '', grid: [] as string[], error: '' }
    try {
      const transform = computeHomography(createWallCorners(wallSizeCm.width, wallSizeCm.height), wallCorners)
      const x = placement.positionCm.x, y = placement.positionCm.y
      const widthCm = product.moduleWidthMm * placement.cols / 10, heightCm = product.moduleHeightMm * placement.rows / 10
      const project = (point: Point) => applyHomography(transform, point)
      const corners = [{ x, y }, { x: x + widthCm, y }, { x: x + widthCm, y: y + heightCm }, { x, y: y + heightCm }]
      const polygon = corners.map((point) => { const p = project(point); return `${p.x},${p.y}` }).join(' ')
      const grid: string[] = []
      for (let col = 1; col < placement.cols; col += 1) {
        const wallX = x + widthCm * col / placement.cols
        const first = project({ x: wallX, y }), second = project({ x: wallX, y: y + heightCm })
        grid.push(`${first.x},${first.y} ${second.x},${second.y}`)
      }
      for (let row = 1; row < placement.rows; row += 1) {
        const wallY = y + heightCm * row / placement.rows
        const first = project({ x, y: wallY }), second = project({ x: x + widthCm, y: wallY })
        grid.push(`${first.x},${first.y} ${second.x},${second.y}`)
      }
      return { photoUrl, photoSize, polygon, grid, error: '' }
    } catch (error) {
      return { photoUrl, photoSize, polygon: '', grid: [] as string[], error: error instanceof Error ? error.message : 'Overlay tidak dapat diproyeksikan.' }
    }
  }, [photoUrl, photoSize, wallCorners, wallSizeCm, placement, product])

  if (!projection.photoUrl || !projection.photoSize || !placement || !product) return null
  const tooLarge = widthCm > wallSizeCm.width || heightCm > wallSizeCm.height
  if (tooLarge) return null

  function dragOverlay(event: PointerEvent<SVGPolygonElement>) {
    const svg = event.currentTarget.ownerSVGElement
    if (!svg || !wallCorners || !placement) return
    const wallToPhoto = computeHomography(createWallCorners(wallSizeCm.width, wallSizeCm.height), wallCorners)
    const inverse = invertHomography(wallToPhoto)
    const photoToWall = (point: Point) => applyHomography(inverse, point)
    const getWallPoint = (pointerEvent: globalThis.PointerEvent) => {
      const matrix = svg.getScreenCTM()
      if (!matrix) return null
      const point = svg.createSVGPoint(); point.x = pointerEvent.clientX; point.y = pointerEvent.clientY
      const imagePoint = point.matrixTransform(matrix.inverse())
      return photoToWall({ x: imagePoint.x, y: imagePoint.y })
    }
    const first = getWallPoint(event.nativeEvent)
    if (!first) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const offset = { x: first.x - placement.positionCm.x, y: first.y - placement.positionCm.y }
    const move = (pointerEvent: globalThis.PointerEvent) => {
      const current = getWallPoint(pointerEvent)
      if (!current) return
      setPlacementPosition(clampPlacementToWall({ x: current.x - offset.x, y: current.y - offset.y }, { width: widthCm, height: heightCm }, wallSizeCm))
    }
    const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', stop)
  }

  if (projection.error || !projection.polygon) return projection.error ? <p className="error-message">{projection.error}</p> : null
  return <div className="overlay-preview"><div className="spec-header"><div><span className="eyebrow">PRATINJAU PENEMPATAN</span><h2>Seret layar ke posisi yang diinginkan</h2></div><span className="drag-hint">GESER UNTUK MEMINDAHKAN</span></div><div className="overlay-stage"><svg viewBox={`0 0 ${projection.photoSize.width} ${projection.photoSize.height}`} role="img" aria-label="Pratinjau layar dengan perspektif pada dinding"><image href={projection.photoUrl} width={projection.photoSize.width} height={projection.photoSize.height} preserveAspectRatio="none"/><polygon points={projection.polygon} className="product-polygon" onPointerDown={dragOverlay}/>{projection.grid.map((points, index) => <polyline key={index} points={points} className="product-grid-line" pointerEvents="none" />)}</svg></div></div>
}
