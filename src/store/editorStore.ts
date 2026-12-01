import { create } from 'zustand'
import type { Placement, Point } from '@/types/project'
interface EditorState {
  photoUrl: string | null; photoSize: { width: number; height: number } | null; wallCorners: [Point, Point, Point, Point] | null
  wallSizeCm: { width: number; height: number }; placements: Placement[]; selectedProductId: string | null; activeStep: 'photo' | 'calibration'
  setPhoto: (url: string, width: number, height: number) => void
  setWallCorners: (corners: [Point, Point, Point, Point]) => void
  setWallSize: (size: { width: number; height: number }) => void
}
export const useEditorStore = create<EditorState>((set) => ({
  photoUrl: null, photoSize: null, wallCorners: null, wallSizeCm: { width: 400, height: 250 }, placements: [], selectedProductId: null, activeStep: 'photo',
  setPhoto: (photoUrl, width, height) => set({ photoUrl, photoSize: { width, height }, wallCorners: [{x:width*.2,y:height*.2},{x:width*.8,y:height*.2},{x:width*.8,y:height*.8},{x:width*.2,y:height*.8}], activeStep: 'calibration' }),
  setWallCorners: (wallCorners) => set({ wallCorners }), setWallSize: (wallSizeCm) => set({ wallSizeCm }),
}))
