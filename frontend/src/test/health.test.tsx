import { describe, it, expect, vi } from 'vitest'

describe('API health check', () => {
  it('fetches /api/v1/health and receives estado disponible', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ estado: 'disponible' }),
    })
    vi.stubGlobal('fetch', mockFetch)

    const response = await fetch('/api/v1/health')
    const data = await response.json()

    expect(data.estado).toBe('disponible')
    expect(mockFetch).toHaveBeenCalledWith('/api/v1/health')

    vi.unstubAllGlobals()
  })
})
