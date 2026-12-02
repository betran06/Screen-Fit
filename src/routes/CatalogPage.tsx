import { useNavigate } from 'react-router-dom'
import { ProductCatalog } from '@/components/catalog/ProductCatalog'
import { useEditorStore } from '@/store/editorStore'
import type { Product } from '@/types/product'

export default function CatalogPage() {
  const selectProduct = useEditorStore((state) => state.selectProduct)
  const navigate = useNavigate()
  function chooseProduct(product: Product) {
    selectProduct(product)
    navigate('/projects/new')
  }
  return <main className="page catalog-page"><div className="page-heading"><div><span className="eyebrow">KATALOG / PILIH MODUL</span><h1>Pilih layar untuk ruang.</h1></div><span className="draft-chip">2 PRODUK CONTOH</span></div><p className="catalog-intro">Data produk masih placeholder. Pastikan spesifikasi diganti dengan data aktual sebelum dipakai untuk perencanaan.</p><ProductCatalog onChoose={chooseProduct} /></main>
}
