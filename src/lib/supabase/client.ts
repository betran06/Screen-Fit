export interface AuthUser { id: string; email: string }
export interface AuthSession { access_token: string; refresh_token: string; expires_at?: number; user: AuthUser }
const baseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '') ?? ''
const apiKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''
const SESSION_KEY = 'screenfit-auth-session'
export const isSupabaseConfigured = Boolean(baseUrl && apiKey)
function loadSession(): AuthSession | null { try { const value = localStorage.getItem(SESSION_KEY); return value ? JSON.parse(value) as AuthSession : null } catch { return null } }
let currentSession = typeof localStorage === 'undefined' ? null : loadSession()
function saveSession(session: AuthSession | null): void {
  currentSession = session
  if (typeof localStorage !== 'undefined') { if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session)); else localStorage.removeItem(SESSION_KEY) }
}
async function request<T>(path: string, init: RequestInit = {}, useUserToken = true): Promise<T> {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY.')
  if (useUserToken && !currentSession?.access_token) throw new Error('Sesi pengguna tidak tersedia. Silakan masuk kembali sebelum mengakses data.')
  const headers = new Headers(init.headers)
  headers.set('apikey', apiKey)
  headers.delete('Authorization')
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (useUserToken && currentSession?.access_token) headers.set('Authorization', `Bearer ${currentSession.access_token}`)
  const response = await fetch(`${baseUrl}${path}`, { ...init, headers })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { msg?: string; message?: string; error_description?: string; code?: string | number; error_code?: string; hint?: string } | null
    if (body?.error_code === 'user_not_found' || body?.code === 'user_not_found') saveSession(null)
    const message = body?.msg ?? body?.message ?? body?.error_description ?? `Permintaan Supabase gagal (${response.status}).`
    const diagnostic = [body?.code ?? body?.error_code, body?.hint].filter(Boolean).join(': ')
    throw new Error(diagnostic ? `${message} (${diagnostic})` : message)
  }
  if (response.status === 204) return undefined as T
  return await response.json() as T
}
export const supabase = {
  get session() { return currentSession },
  async signIn(email: string, password: string): Promise<AuthSession> { const session = await request<AuthSession>('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) }, false); saveSession(session); return session },
  async signUp(email: string, password: string): Promise<AuthSession | null> { const session = await request<AuthSession>('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password }) }, false); if (session.access_token) saveSession(session); return session.access_token ? session : null },
  async signOut(): Promise<void> { if (currentSession) await request<void>('/auth/v1/logout', { method: 'POST' }).catch(() => undefined); saveSession(null) },
  async getUser(): Promise<AuthUser | null> { if (!currentSession) return null; try { return await request<AuthUser>('/auth/v1/user') } catch { saveSession(null); return null } },
  async getRole(userId: string): Promise<string> { const rows = await request<Array<{ role: string }>>(`/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=role`); return rows[0]?.role ?? 'member' },
  async get<T>(path: string): Promise<T> { return request<T>(path) },
  async post<T>(path: string, value: unknown, prefer = 'return=representation'): Promise<T> { return request<T>(path, { method: 'POST', headers: { Prefer: prefer }, body: JSON.stringify(value) }) },
  async patch<T>(path: string, value: unknown, prefer = 'return=representation'): Promise<T> { return request<T>(path, { method: 'PATCH', headers: { Prefer: prefer }, body: JSON.stringify(value) }) },
  async delete(path: string, prefer = 'return=minimal'): Promise<void> { await request<void>(path, { method: 'DELETE', headers: { Prefer: prefer } }) },
  async upload(path: string, file: Blob): Promise<void> { await request<void>(`/storage/v1/object/project-photos/${path}`, { method: 'POST', headers: { 'Content-Type': file.type || 'image/jpeg', 'x-upsert': 'true' }, body: file }) },
  async removePhoto(path: string): Promise<void> { await request<void>('/storage/v1/object/project-photos', { method: 'DELETE', body: JSON.stringify({ prefixes: [path] }) }).catch(() => undefined) },
  async signedPhotoUrl(path: string): Promise<string> { const result = await request<{ signedURL: string }>(`/storage/v1/object/sign/project-photos/${path}`, { method: 'POST', body: JSON.stringify({ expiresIn: 3600 }) }); return result.signedURL.startsWith('http') ? result.signedURL : `${baseUrl}/storage/v1${result.signedURL}` },
}