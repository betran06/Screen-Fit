import productsData from '@/data/products.json'
import type { Product } from '@/types/product'

const products = productsData as Product[]

export function ProductCatalog({ onChoose }: { onChoose: (product: Product) => void }) {
  return <div className="catalog-grid">{products.map((product, index) => <article className="product-card" key={product.id}><div className={`product-art product-art-${index}`}><span>{product.type === 'videowall' ? 'LCD' : 'LED'}</span><div className="product-art-screen" /></div><div className="product-card-copy"><span className="eyebrow">{product.type === 'videowall' ? 'VIDEOWALL' : 'VIDEOTRON'}</span><h2>{product.name}</h2><p>{product.moduleWidthMm} × {product.moduleHeightMm} mm per modul</p><p>{product.moduleResolution.w} × {product.moduleResolution.h} px · {product.weightKg} kg/modul</p><button className="primary-button" onClick={() => onChoose(product)}>Pilih produk <span>↗</span></button></div></article>)}</div>
}
