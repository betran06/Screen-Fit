import { create } from 'zustand'
import type { Placement, Point } from '@/types/project'
import type { Product } from '@/types/product'
interface EditorState {
  photoUrl: string | null; photoSize: { width: number; height: number } | null; wallCorners: [Point, Point, Point, Point] | null
  wallSizeCm: { width: number; height: number }; placements: Placement[]; selectedProductId: string | null; activeStep: 'photo' | 'calibration'
  setPhoto: (url: string, width: number, height: number) => void
  setWallCorners: (corners: [Point, Point, Point, Point]) => void
  setWallSize: (size: { width: number; height: number }) => void
  selectProduct: (product: Product) => void
  setConfiguration: (cols: number, rows: number) => void
  setPlacementPosition: (positionCm: Point) => void
}
export const useEditorStore = create<EditorState>((set) => ({
  photoUrl: null, photoSize: null, wallCorners: null, wallSizeCm: { width: 400, height: 250 }, placements: [], selectedProductId: null, activeStep: 'photo',
  setPhoto: (photoUrl, width, height) => set({ photoUrl, photoSize: { width, height }, wallCorners: [{x:width*.2,y:height*.2},{x:width*.8,y:height*.2},{x:width*.8,y:height*.8},{x:width*.2,y:height*.8}], activeStep: 'calibration' }),
  setWallCorners: (wallCorners) => set({ wallCorners }), setWallSize: (wallSizeCm) => set({ wallSizeCm }),
  selectProduct: (product) => set((state) => {
    const cols = state.placements[0]?.cols ?? 1
    const rows = state.placements[0]?.rows ?? 1
    const widthCm = product.moduleWidthMm * cols / 10
    const heightCm = product.moduleHeightMm * rows / 10
    return {
      selectedProductId: product.id,
      placements: [{ id: 'active-placement', productId: product.id, cols, rows, positionCm: { x: Math.max(0, (state.wallSizeCm.width - widthCm) / 2), y: Math.max(0, (state.wallSizeCm.height - heightCm) / 2) } }],
    }
  }),
  setConfiguration: (cols, rows) => set((state) => ({ placements: state.placements.map((placement) => ({ ...placement, cols, rows })) })),
  setPlacementPosition: (positionCm) => set((state) => ({ placements: state.placements.map((placement) => ({ ...placement, positionCm })) })),
}))
