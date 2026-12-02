import productsData from '@/data/products.json'
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client'
import type { Product } from '@/types/product'
interface ProductRow { id:string; type:Product['type']; name:string; module_width_mm:number; module_height_mm:number; bezel_mm:number|null; pixel_pitch_mm:number|null; module_resolution:{w:number;h:number}; weight_kg:number; power_w:number; image_url:string|null }
function fromRow(row:ProductRow):Product{return{id:row.id,type:row.type,name:row.name,moduleWidthMm:Number(row.module_width_mm),moduleHeightMm:Number(row.module_height_mm),bezelMm:row.bezel_mm??undefined,pixelPitchMm:row.pixel_pitch_mm??undefined,moduleResolution:row.module_resolution,weightKg:Number(row.weight_kg),powerW:Number(row.power_w),imageUrl:row.image_url??undefined}}
function toRow(product:Product):ProductRow{return{id:product.id,type:product.type,name:product.name,module_width_mm:product.moduleWidthMm,module_height_mm:product.moduleHeightMm,bezel_mm:product.bezelMm??null,pixel_pitch_mm:product.pixelPitchMm??null,module_resolution:product.moduleResolution,weight_kg:product.weightKg,power_w:product.powerW,image_url:product.imageUrl??null}}
export const productRepository={
  async list():Promise<Product[]>{if(!isSupabaseConfigured)return productsData as Product[];const rows=await supabase.get<ProductRow[]>('/rest/v1/products?select=*&order=name.asc');return rows.length?rows.map(fromRow):productsData as Product[]},
  async save(product:Product):Promise<Product>{if(!isSupabaseConfigured)throw new Error('Pengelolaan katalog memerlukan koneksi Supabase.');const rows=await supabase.post<ProductRow[]>('/rest/v1/products?on_conflict=id',toRow(product),'resolution=merge-duplicates,return=representation');return fromRow(rows[0]??toRow(product))},
}