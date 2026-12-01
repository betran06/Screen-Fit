export type ProductType = 'videowall' | 'videotron'
export interface Product { id: string; type: ProductType; name: string; moduleWidthMm: number; moduleHeightMm: number; bezelMm?: number; pixelPitchMm?: number; moduleResolution: { w: number; h: number }; weightKg: number; powerW: number; imageUrl?: string }
