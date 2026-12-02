import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { isSupabaseConfigured } from '@/lib/supabase/client'
import { useAuth } from '@/auth/AuthContext'
export function ProtectedRoute({children}:{children:ReactNode}){
  const {user,loading}=useAuth(),location=useLocation()
  if(!isSupabaseConfigured)return <>{children}</>
  if(loading)return <main className="page">Memeriksa sesi...</main>
  return user?<>{children}</>:<Navigate to="/login" replace state={{from:location.pathname}}/>
}