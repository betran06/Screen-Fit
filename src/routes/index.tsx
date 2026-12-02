import { lazy,Suspense } from 'react'
import { createBrowserRouter,Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
const EditorPage=lazy(()=>import('./EditorPage'))
const CatalogPage=lazy(()=>import('./CatalogPage'))
const ProjectListPage=lazy(()=>import('./ProjectListPage'))
const LoginPage=lazy(()=>import('./LoginPage'))
const AdminPage=lazy(()=>import('./AdminPage'))
const loading=<main className="page">Memuat...</main>
const protect=(element:ReactNode)=><ProtectedRoute>{element}</ProtectedRoute>
export const router=createBrowserRouter([{element:<AppShell/>,children:[{path:'/',element:<Navigate to="/projects" replace/>},{path:'/login',element:<Suspense fallback={loading}><LoginPage/></Suspense>},{path:'/register',element:<Suspense fallback={loading}><LoginPage/></Suspense>},{path:'/projects',element:protect(<Suspense fallback={loading}><ProjectListPage/></Suspense>)},{path:'/projects/new',element:protect(<Suspense fallback={loading}><EditorPage/></Suspense>)},{path:'/projects/:id',element:protect(<Suspense fallback={loading}><EditorPage/></Suspense>)},{path:'/catalog',element:protect(<Suspense fallback={loading}><CatalogPage/></Suspense>)},{path:'/admin',element:protect(<Suspense fallback={loading}><AdminPage/></Suspense>)},{path:'*',element:<Navigate to='/login' replace/>}]}])