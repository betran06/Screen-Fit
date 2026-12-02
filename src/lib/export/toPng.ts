export async function exportPng(source: SVGSVGElement, filename: string): Promise<void> {
  const viewBox=source.viewBox.baseVal
  const scale=Math.min(2,2000/Math.max(viewBox.width,viewBox.height))
  const canvas=document.createElement('canvas');canvas.width=Math.round(viewBox.width*scale);canvas.height=Math.round((viewBox.height+36)*scale)
  const context=canvas.getContext('2d');if(!context)throw new Error('Browser tidak mendukung export gambar.')
  context.scale(scale,scale);context.fillStyle='#fffefa';context.fillRect(0,0,viewBox.width,viewBox.height+36)
  const clone=source.cloneNode(true) as SVGSVGElement;clone.setAttribute('xmlns','http://www.w3.org/2000/svg');clone.setAttribute('width',String(viewBox.width));clone.setAttribute('height',String(viewBox.height))
  clone.querySelectorAll('.product-polygon').forEach(node=>{node.setAttribute('fill','#b9f06b78');node.setAttribute('stroke','#b9f06b');node.setAttribute('stroke-width','3')})
  clone.querySelectorAll('.product-grid-line').forEach(node=>{node.setAttribute('fill','none');node.setAttribute('stroke','#f4ffe5');node.setAttribute('stroke-width','1.5')})
  const blob=new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob)
  try{const image=new Image();image.src=url;await image.decode();context.drawImage(image,0,0,viewBox.width,viewBox.height)}finally{URL.revokeObjectURL(url)}
  context.fillStyle='#14221e';context.font='12px sans-serif';context.fillText('Gambaran kasar. Akurasi bergantung pada sudut foto dan ukuran referensi.',8,viewBox.height+23)
  const link=document.createElement('a');link.download=filename;link.href=canvas.toDataURL('image/png');link.click()
}