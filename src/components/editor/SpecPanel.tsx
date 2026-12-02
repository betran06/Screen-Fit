import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { productRepository } from '@/lib/products/productRepository'
import { calculateVideotronSpecs } from '@/lib/specs/videotron'
import { calculateVideowallSpecs } from '@/lib/specs/videowall'
import { useEditorStore } from '@/store/editorStore'
import type { Product } from '@/types/product'

const numberFormat = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

export function SpecPanel() {
  const [products, setProducts] = useState<Product[]>([])
  useEffect(() => { void productRepository.list().then(setProducts) }, [])
  const { selectedProductId, placements, wallSizeCm, selectProduct, setConfiguration } = useEditorStore()
  const selectedProduct = products.find((product) => product.id === selectedProductId)
  const placement = placements[0]
  if (!selectedProduct || !placement) return <section className="spec-panel empty-spec"><span className="eyebrow">KONFIGURASI LAYAR</span><h2>Tambahkan produk</h2><p>Pilih modul dari katalog untuk mulai mengatur ukuran videowall atau videotron.</p><Link className="primary-button" to="/catalog">Buka katalog <span>↗</span></Link></section>

  let specs
  let error = ''
  try {
    specs = selectedProduct.type === 'videowall'
      ? calculateVideowallSpecs(selectedProduct, placement.cols, placement.rows, wallSizeCm)
      : calculateVideotronSpecs(selectedProduct, placement.cols, placement.rows, wallSizeCm)
  } catch (caught) {
    error = caught instanceof Error ? caught.message : 'Konfigurasi produk tidak valid.'
  }

  return <section className="spec-panel"><div className="spec-header"><div><span className="eyebrow">KONFIGURASI LAYAR</span><h2>Ukuran & spesifikasi</h2></div><Link to="/catalog" className="text-link">Ganti produk ↗</Link></div><label className="select-label">Produk<select value={selectedProduct.id} onChange={(event) => { const product = products.find((item) => item.id === event.target.value); if (product) selectProduct(product) }}>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label><div className="config-fields"><label>Kolom<input type="number" min="1" step="1" value={placement.cols} onChange={(event) => setConfiguration(Number(event.target.value), placement.rows)} /></label><span>×</span><label>Baris<input type="number" min="1" step="1" value={placement.rows} onChange={(event) => setConfiguration(placement.cols, Number(event.target.value))} /></label><span className="module-count">{placement.cols * placement.rows} modul</span></div>
    {error ? <p className="error-message">{error}</p> : specs && <>
      {specs.exceedsWall && <div className="wall-warning" role="alert"><strong>Melebihi ukuran dinding</strong><span>Konfigurasi ini {numberFormat.format(specs.widthCm)} × {numberFormat.format(specs.heightCm)} cm, sementara dinding {numberFormat.format(wallSizeCm.width)} × {numberFormat.format(wallSizeCm.height)} cm. Kecilkan jumlah modul.</span></div>}
      <div className="spec-grid"><div><span>DIMENSI TOTAL</span><strong>{numberFormat.format(specs.widthCm)} × {numberFormat.format(specs.heightCm)} cm</strong></div><div><span>RESOLUSI</span><strong>{numberFormat.format(specs.resolution.width)} × {numberFormat.format(specs.resolution.height)} px</strong></div><div><span>JUMLAH MODUL</span><strong>{specs.moduleCount}</strong></div><div><span>BERAT TOTAL</span><strong>{numberFormat.format(specs.weightKg)} kg</strong></div><div><span>DAYA MAKSIMUM</span><strong>{numberFormat.format(specs.powerW)} W</strong></div><div><span>LUAS / RASIO</span><strong>{numberFormat.format(specs.areaM2)} m² · {numberFormat.format(specs.aspectRatio)}:1</strong></div><div><span>JARAK PANDANG MINIMUM</span><strong>≈ {numberFormat.format(specs.minimumViewingDistanceM)} m</strong></div><div><span>JARAK NYAMAN (PERKIRAAN)</span><strong>{numberFormat.format(specs.comfortableViewingDistanceM.min)}–{numberFormat.format(specs.comfortableViewingDistanceM.max)} m</strong></div></div>
      <p className="spec-footnote">Jarak pandang merupakan perkiraan berdasarkan pixel pitch {numberFormat.format(specs.pixelPitchMm)} mm.</p>
    </>}
  </section>
}
