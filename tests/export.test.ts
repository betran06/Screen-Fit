import { afterEach, describe, expect, it, vi } from 'vitest'
import { exportPdf } from '../src/lib/export/toPdf'

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers() })

describe('PDF print export', () => {
  it('renders project metadata, preview, specs, and disclaimer in printable markup', () => {
    const frame = window.document.createElement('iframe')
    window.document.body.append(frame)
    const popup = frame.contentWindow!
    const print = vi.fn()
    Object.defineProperty(popup, 'print', { value: print, configurable: true })
    Object.defineProperty(popup, 'focus', { value: vi.fn(), configurable: true })
    const document = popup.document
    vi.spyOn(window, 'open').mockReturnValue(popup)
    vi.useFakeTimers()

    exportPdf('<Project>', 'Client & Co', ['Resolution: 1920 x 1080 px'], 'data:image/svg+xml,%3Csvg%3E')

    expect(document.title).toBe('<Project>')
    expect(document.querySelector('h1')?.textContent).toBe('<Project>')
    expect(document.querySelector('script')).toBeNull()
    expect(document.querySelector('.preview')?.getAttribute('src')).toContain('data:image/svg+xml')
    expect(document.body.textContent).toContain('Resolution: 1920 x 1080 px')
    expect(document.body.textContent).toContain('Client & Co')
    expect(document.body.textContent).toContain('Gambaran kasar')
    vi.advanceTimersByTime(1500)
    expect(print).toHaveBeenCalledOnce()
    frame.remove()
  })

  it('requires pop-ups to be enabled', () => {
    vi.spyOn(window, 'open').mockReturnValue(null)
    expect(() => exportPdf('Project', '', [])).toThrow('Izinkan jendela pop-up')
  })
})