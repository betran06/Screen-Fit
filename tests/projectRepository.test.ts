import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project } from '../src/types/project'

const fixture: Project = {
  id: 'project-1', name: 'Ruang Rapat', client: 'Contoh Client', photoUrl: 'data:image/jpeg;base64,AA==',
  photoSize: { width: 1200, height: 800 }, wallCorners: [{ x: 1, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 4 }, { x: 1, y: 4 }],
  wallSizeCm: { width: 400, height: 250 }, placements: [{ id: 'placement-1', productId: 'screen-1', cols: 2, rows: 2, positionCm: { x: 20, y: 30 } }],
  createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
}

let projectRepository: typeof import('../src/lib/projects/projectRepository').projectRepository

beforeEach(async () => {
  vi.stubEnv('VITE_SUPABASE_URL', '')
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
  projectRepository = (await import('../src/lib/projects/projectRepository')).projectRepository
})

afterEach(() => {
  localStorage.clear()
  vi.unstubAllEnvs()
})

describe('projectRepository local storage', () => {
  it('saves and restores the full editor state', async () => {
    await projectRepository.save(fixture)
    expect(await projectRepository.get(fixture.id)).toMatchObject({ ...fixture, updatedAt: expect.any(String) })
    expect(await projectRepository.list()).toHaveLength(1)
  })

  it('duplicates a project with its photo and editor state', async () => {
    await projectRepository.save(fixture)
    const duplicate = await projectRepository.duplicate(fixture.id)
    expect(duplicate.id).not.toBe(fixture.id)
    expect(duplicate.name).toBe('Ruang Rapat (salinan)')
    expect(duplicate.photoUrl).toBe(fixture.photoUrl)
    expect(duplicate.placements).toEqual(fixture.placements)
  })

  it('deletes only the selected project', async () => {
    await projectRepository.save(fixture)
    await projectRepository.save({ ...fixture, id: 'project-2', name: 'Proyek lain' })
    await projectRepository.delete(fixture.id)
    expect(await projectRepository.get(fixture.id)).toBeNull()
    expect((await projectRepository.list()).map((project) => project.id)).toEqual(['project-2'])
  })
})
