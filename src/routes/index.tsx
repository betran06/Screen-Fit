import { lazy,Suspense } from 'react'
import { createBrowserRouter,Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
const EditorPage=lazy(()=>import('./EditorPage'))
const CatalogPage=lazy(()=>import('./CatalogPage'))
export const router=createBrowserRouter([{element:<AppShell/>,children:[{path:'/',element:<Navigate to="/projects" replace/>},{path:'/projects',element:<Suspense fallback={<main className="page">Memuat editor…</main>}><EditorPage/></Suspense>},{path:'/projects/:id',element:<Suspense fallback={<main className="page">Memuat editor…</main>}><EditorPage/></Suspense>},{path:'/catalog',element:<Suspense fallback={<main className="page">Memuat katalog…</main>}><CatalogPage/></Suspense>}]}])
