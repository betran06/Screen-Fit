import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { isSupabaseConfigured, supabase, type AuthUser } from '@/lib/supabase/client'
interface AuthContextValue { user: AuthUser | null; role: string; loading: boolean; signIn: (email:string,password:string)=>Promise<void>; signUp:(email:string,password:string)=>Promise<boolean>; signOut:()=>Promise<void>; refresh:()=>Promise<void> }
const AuthContext=createContext<AuthContextValue|null>(null)
export function AuthProvider({children}:{children:ReactNode}){
  const [user,setUser]=useState<AuthUser|null>(null),[role,setRole]=useState('member'),[loading,setLoading]=useState(isSupabaseConfigured)
  const refresh=async()=>{if(!isSupabaseConfigured){setLoading(false);return}setLoading(true);const next=await supabase.getUser();setUser(next);setRole(next?await supabase.getRole(next.id).catch(()=> 'member'):'member');setLoading(false)}
  useEffect(()=>{void refresh()},[])
  const value=useMemo<AuthContextValue>(()=>({user,role,loading,refresh,async signIn(email,password){await supabase.signIn(email,password);await refresh()},async signUp(email,password){const session=await supabase.signUp(email,password);await refresh();return Boolean(session)},async signOut(){await supabase.signOut();setUser(null);setRole('member')}}),[user,role,loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('useAuth harus digunakan di dalam AuthProvider.');return value}