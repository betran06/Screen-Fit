export interface Point { x: number; y: number }
export interface Placement { id: string; productId: string; cols: number; rows: number; positionCm: Point }
export interface Project { id: string; name: string; client?: string; photoUrl: string; wallCorners: [Point, Point, Point, Point]; wallSizeCm: { width: number; height: number }; placements: Placement[]; createdBy?: string; updatedAt: string }
