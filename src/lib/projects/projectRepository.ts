import type { Project } from '@/types/project'
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client'

const LOCAL_KEY = 'screenfit-projects'
interface ProjectRow { id: string; user_id: string; name: string; client: string | null; project_data: Omit<Project, 'photoUrl'>; photo_path: string | null; created_at: string; updated_at: string }
function localProjects(): Project[] { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]') as Project[] } catch { return [] } }
function saveLocal(projects: Project[]): void { localStorage.setItem(LOCAL_KEY, JSON.stringify(projects)) }
function rowToProject(row: ProjectRow, photoUrl: string): Project { return { ...row.project_data, id: row.id, name: row.name, client: row.client ?? undefined, photoUrl, photoPath: row.photo_path ?? undefined, createdBy: row.user_id, createdAt: row.created_at, updatedAt: row.updated_at } }
async function materialize(row: ProjectRow): Promise<Project> {
  const photoUrl = row.photo_path ? await supabase.signedPhotoUrl(row.photo_path) : ''
  return rowToProject(row, photoUrl)
}

export const projectRepository = {
  async list(): Promise<Project[]> {
    if (!isSupabaseConfigured) return localProjects().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    const rows = await supabase.get<ProjectRow[]>('/rest/v1/projects?select=id,user_id,name,client,project_data,photo_path,created_at,updated_at&order=updated_at.desc')
    return Promise.all(rows.map(materialize))
  },
  async get(id: string): Promise<Project | null> {
    if (!isSupabaseConfigured) return localProjects().find((project) => project.id === id) ?? null
    const rows = await supabase.get<ProjectRow[]>(`/rest/v1/projects?id=eq.${encodeURIComponent(id)}&select=id,user_id,name,client,project_data,photo_path,created_at,updated_at&limit=1`)
    return rows[0] ? materialize(rows[0]) : null
  },
  async save(project: Project): Promise<Project> {
    const saved = { ...project, updatedAt: new Date().toISOString() }
    if (!isSupabaseConfigured) {
      const projects = localProjects(), index = projects.findIndex((item) => item.id === saved.id)
      if (index < 0) projects.push(saved); else projects[index] = saved
      saveLocal(projects)
      return saved
    }
    const user = supabase.session?.user
    if (!user) throw new Error('Silakan masuk sebelum menyimpan proyek ke Supabase.')
    let photoPath = project.photoPath ?? null
    if (project.photoUrl.startsWith('data:')) {
      const photo = await (await fetch(project.photoUrl)).blob()
      photoPath = `${user.id}/${project.id}/photo.jpg`
      await supabase.upload(photoPath, photo)
    }
    const { photoUrl: _photoUrl, photoPath: _photoPath, ...projectData } = saved
    const row = { id: saved.id, user_id: user.id, name: saved.name, client: saved.client ?? null, project_data: projectData, photo_path: photoPath, updated_at: saved.updatedAt }
    await supabase.post<ProjectRow[]>('/rest/v1/projects?on_conflict=id', row, 'resolution=merge-duplicates,return=representation')
    return { ...saved, photoPath: photoPath ?? undefined }
  },
  async delete(id: string): Promise<void> {
    if (!isSupabaseConfigured) { saveLocal(localProjects().filter((project) => project.id !== id)); return }
    const project = await this.get(id)
    await supabase.delete(`/rest/v1/projects?id=eq.${encodeURIComponent(id)}`)
    if (project?.photoPath) {
      const remaining = await this.list()
      if (!remaining.some((item) => item.photoPath === project.photoPath)) await supabase.removePhoto(project.photoPath)
    }
  },
  async duplicate(id: string): Promise<Project> {
    const project = await this.get(id)
    if (!project) throw new Error('Proyek tidak ditemukan atau tidak dapat diakses.')
    return this.save({ ...project, id: crypto.randomUUID(), name: `${project.name} (salinan)`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
  },
}