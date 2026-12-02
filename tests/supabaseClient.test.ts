import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const session = {
  access_token: 'user-access-token',
  refresh_token: 'refresh-token',
  user: { id: 'user-123', email: 'member@example.com' },
}

beforeEach(() => {
  localStorage.clear()
  vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co')
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test-key')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
  vi.resetModules()
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('Supabase REST authentication headers', () => {
  it('uses the publishable key as apikey and the signed-in access token as Bearer', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(session), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify([{ role: 'admin' }]), { status: 200 }))
    const { supabase } = await import('../src/lib/supabase/client')

    await supabase.signIn(session.user.email, 'password123')
    await expect(supabase.getRole(session.user.id)).resolves.toBe('admin')

    const authHeaders = new Headers(fetchMock.mock.calls[0][1]?.headers)
    const roleHeaders = new Headers(fetchMock.mock.calls[1][1]?.headers)
    expect(authHeaders.get('apikey')).toBe('sb_publishable_test-key')
    expect(authHeaders.has('Authorization')).toBe(false)
    expect(roleHeaders.get('apikey')).toBe('sb_publishable_test-key')
    expect(roleHeaders.get('Authorization')).toBe('Bearer user-access-token')
  })

  it('does not send REST requests without an authenticated user session', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
    const { supabase } = await import('../src/lib/supabase/client')

    await expect(supabase.getRole('user-123')).rejects.toThrow('Sesi pengguna tidak tersedia')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
