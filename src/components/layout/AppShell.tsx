import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { isSupabaseConfigured } from '@/lib/supabase/client'

export function AppShell() {
  const { user, role, signOut } = useAuth()
  return <div className="app-shell"><header className="topbar"><Link to="/projects" className="brand"><span className="brand-mark">S</span><span>screenfit<span className="brand-period">.</span></span></Link><nav><Link to="/projects">Proyek</Link><Link to="/catalog">Katalog</Link>{role === 'admin' && <Link to="/admin">Admin</Link>}</nav>{isSupabaseConfigured ? user ? <button className="account-action" onClick={() => void signOut()}>Keluar</button> : <Link className="account-action" to="/login">Masuk</Link> : <span className="local-badge"><i /> MODE LOKAL</span>}</header><Outlet /></div>
}