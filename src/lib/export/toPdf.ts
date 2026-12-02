export function exportPdf(title: string, client: string, details: string[], imageUrl?: string): void {
  const image = imageUrl ? `<img class="preview" src="${escapeHtml(imageUrl)}" alt="Pratinjau proyek">` : ''
  const rows = details.map((line) => `<tr><td>${escapeHtml(line)}</td></tr>`).join('')
  const content = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>@page{size:A4;margin:14mm}body{font:12px Arial,sans-serif;color:#14221e;margin:0}h1{font-size:22px;margin:0 0 8px}.meta{line-height:1.5}.preview{display:block;max-width:100%;max-height:48vh;margin:14px auto;object-fit:contain}table{border-collapse:collapse;width:100%;margin:12px 0}td{padding:6px 8px;border-bottom:1px solid #ddd}.disclaimer{margin-top:18px;color:#555;font-size:10px}button{margin:12px 0}@media print{button{display:none}}</style></head><body><h1>${escapeHtml(title)}</h1><p class="meta">Client: ${escapeHtml(client || '-')}<br>Tanggal: ${new Date().toLocaleDateString('id-ID')}</p>${image}<table>${rows}</table><p class="disclaimer">Gambaran kasar. Akurasi bergantung pada sudut foto dan ukuran referensi. Ambil foto sejajar dinding untuk hasil terbaik.</p><button onclick="print()">Simpan sebagai PDF</button></body></html>`
  const popup = window.open('', '_blank')
  if (!popup) throw new Error('Izinkan jendela pop-up untuk membuat PDF.')
  popup.document.write(content)
  popup.document.close()
  popup.focus()
  let printed = false
  const print = () => { if (!printed) { printed = true; popup.print() } }
  const preview = popup.document.querySelector('img')
  if (preview && !preview.complete) {
    preview.addEventListener('load', print, { once: true })
    preview.addEventListener('error', print, { once: true })
    setTimeout(print, 1500)
  } else setTimeout(print, 200)
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character))
}