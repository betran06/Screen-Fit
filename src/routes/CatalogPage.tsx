import { useEffect,useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ProductCatalog } from '@/components/catalog/ProductCatalog'
import { useEditorStore } from '@/store/editorStore'
import { productRepository } from '@/lib/products/productRepository'
import type { Product } from '@/types/product'
export default function CatalogPage(){const selectProduct=useEditorStore(s=>s.selectProduct),navigate=useNavigate(),[products,setProducts]=useState<Product[]>([]);useEffect(()=>{void productRepository.list().then(setProducts)},[]);function chooseProduct(product:Product){selectProduct(product);navigate('/projects/new')}return <main className="page catalog-page"><div className="page-heading"><div><span className="eyebrow">KATALOG / PILIH MODUL</span><h1>Pilih layar untuk ruang.</h1></div><span className="draft-chip">{products.length} PRODUK</span></div><p className="catalog-intro">Data produk placeholder; pastikan spesifikasi aktual sebelum perencanaan.</p><ProductCatalog products={products} onChoose={chooseProduct}/></main>}