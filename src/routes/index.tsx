import { lazy,Suspense } from 'react'
import { createBrowserRouter,Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
const EditorPage=lazy(()=>import('./EditorPage'))
function PlaceholderPage({title,label}:{title:string;label:string}){return <main className="page placeholder-page"><span className="eyebrow">{label}</span><h1>{title}</h1><p>Halaman ini disiapkan untuk fase berikutnya.</p><a className="primary-button" href="/">Buka editor kalibrasi <span>↗</span></a></main>}
export const router=createBrowserRouter([{element:<AppShell/>,children:[{path:'/',element:<Navigate to="/projects" replace/>},{path:'/projects',element:<Suspense fallback={<main className="page">Memuat editor…</main>}><EditorPage/></Suspense>},{path:'/projects/:id',element:<Suspense fallback={<main className="page">Memuat editor…</main>}><EditorPage/></Suspense>},{path:'/catalog',element:<PlaceholderPage title="Katalog produk" label="SCREENFIT / KATALOG"/>}]}])
