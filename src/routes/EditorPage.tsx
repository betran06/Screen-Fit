import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CalibrationStep } from '@/components/editor/CalibrationStep'
import { EditorCanvas } from '@/components/editor/EditorCanvas'
import { SpecPanel } from '@/components/editor/SpecPanel'
import { useEditorStore } from '@/store/editorStore'
import { projectRepository } from '@/lib/projects/projectRepository'
import { productRepository } from '@/lib/products/productRepository'
import { calculateVideotronSpecs } from '@/lib/specs/videotron'
import { calculateVideowallSpecs } from '@/lib/specs/videowall'
import type { Project } from '@/types/project'
import type { Product } from '@/types/product'
import { exportPng } from '@/lib/export/toPng'
import { exportPdf } from '@/lib/export/toPdf'

function svgDataUrl(source: SVGSVGElement): string {
  const clone = source.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.querySelectorAll('.product-polygon').forEach((node) => {
    node.setAttribute('fill', '#b9f06b78')
    node.setAttribute('stroke', '#b9f06b')
    node.setAttribute('stroke-width', '3')
  })
  clone.querySelectorAll('.product-grid-line').forEach((node) => {
    node.setAttribute('fill', 'none')
    node.setAttribute('stroke', '#f4ffe5')
    node.setAttribute('stroke-width', '1.5')
  })
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`
}

export default function EditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const store = useEditorStore()
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const exportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    void productRepository.list().then(setProducts).catch(() => setProducts([]))
    if (id === 'new') {
      if (store.projectId) store.newProject()
      return
    }
    if (id) {
      void projectRepository.get(id).then((project) => {
        if (project) store.loadProject(project)
        else setNotice('Proyek tidak ditemukan.')
      }).catch((error: unknown) => setNotice(error instanceof Error ? error.message : 'Gagal membuka proyek.'))
    }
  }, [id])

  async function save() {
    if (!store.photoUrl) { setNotice('Tambahkan foto sebelum menyimpan proyek.'); return }
    setBusy(true)
    setNotice('')
    try {
      const now = new Date().toISOString()
      const project: Project = {
        id: store.projectId ?? crypto.randomUUID(), name: store.projectName, client: store.clientName,
        photoUrl: store.photoUrl, photoPath: store.photoPath, photoSize: store.photoSize,
        wallCorners: store.wallCorners ?? [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }],
        wallSizeCm: store.wallSizeCm, placements: store.placements, createdAt: now, updatedAt: now,
      }
      const saved = await projectRepository.save(project)
      store.loadProject(saved)
      setNotice('Proyek tersimpan.')
      if (!id) navigate(`/projects/${saved.id}`, { replace: true })
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Gagal menyimpan proyek.')
    } finally { setBusy(false) }
  }

  async function downloadPng() {
    const previewElement = exportRef.current?.querySelector('.overlay-stage svg')
    const preview = previewElement instanceof SVGSVGElement ? previewElement : null
    if (!preview) { setNotice('Pilih produk dan tunggu pratinjau sebelum mengekspor PNG.'); return }
    try { await exportPng(preview, `${store.projectName}.png`) }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Ekspor PNG gagal.') }
  }

  function downloadPdf() {
    const previewElement = exportRef.current?.querySelector('.overlay-stage svg')
    const preview = previewElement instanceof SVGSVGElement ? previewElement : null
    const placement = store.placements[0]
    const product = products.find((item) => item.id === placement?.productId)
    const details = [`Ukuran dinding: ${store.wallSizeCm.width} x ${store.wallSizeCm.height} cm`]
    if (placement && product) {
      const specs = product.type === 'videowall'
        ? calculateVideowallSpecs(product, placement.cols, placement.rows, store.wallSizeCm)
        : calculateVideotronSpecs(product, placement.cols, placement.rows, store.wallSizeCm)
      details.push(`Produk: ${product.name}`, `Dimensi layar: ${specs.widthCm} x ${specs.heightCm} cm`, `Resolusi: ${specs.resolution.width} x ${specs.resolution.height} px`, `Jumlah modul: ${specs.moduleCount}`, `Berat total: ${specs.weightKg} kg`, `Daya maksimum: ${specs.powerW} W`, `Jarak pandang minimum: ${specs.minimumViewingDistanceM} m`)
    }
    try { exportPdf(store.projectName, store.clientName, details, preview ? svgDataUrl(preview) : store.photoUrl ?? undefined) }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Ekspor PDF gagal.') }
  }

  return <main className="page editor-page">
    <div className="page-heading"><div><span className="eyebrow">WORKSPACE / KALIBRASI</span><h1>Ruang sebelum layar.</h1></div><Link className="draft-chip" to="/projects">Daftar proyek</Link></div>
    <div className="project-meta"><label>Nama proyek<input value={store.projectName} onChange={(event) => store.setProjectMetadata(event.target.value, store.clientName)} /></label><label>Nama client<input value={store.clientName} onChange={(event) => store.setProjectMetadata(store.projectName, event.target.value)} /></label><button className="primary-button" onClick={() => void save()} disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan proyek'}</button><button onClick={() => void downloadPng()}>Unduh PNG</button><button onClick={downloadPdf}>Ekspor PDF</button></div>
    {notice && <p className="success-message" role="status">{notice}</p>}
    <div ref={exportRef}><CalibrationStep /><div className="phase-two-grid"><SpecPanel /><EditorCanvas /></div><p className="disclaimer">Hasil hanya gambaran kasar. Akurasi bergantung pada sudut foto dan ukuran referensi. Sarankan foto diambil sejajar dinding.</p></div>
  </main>
}