import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDrumPlayer } from '../audio/useDrumPlayer'
import type { PatronRitmico } from '../api/types'

const PATRON: PatronRitmico = {
  compas: '4/4',
  subdivisiones_por_compas: 16,
  bpm: 70,
  pistas: [
    { instrumento: 'hi_hat', pasos: [0, 2, 4, 6, 8, 10, 12, 14] },
    { instrumento: 'kick', pasos: [0, 8] },
  ],
}

describe('useDrumPlayer', () => {
  beforeEach(() => {
    // Mock AudioContext
    const mockCtx = {
      currentTime: 0,
      state: 'running',
      resume: vi.fn().mockResolvedValue(undefined),
      close: vi.fn().mockResolvedValue(undefined),
      createBufferSource: vi.fn(() => ({
        buffer: null,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      })),
      createBuffer: vi.fn(() => ({
        getChannelData: vi.fn(() => new Float32Array(100)),
      })),
      createBiquadFilter: vi.fn(() => ({
        type: '',
        frequency: { value: 0 },
        connect: vi.fn(),
      })),
      createGain: vi.fn(() => ({
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
      })),
      createOscillator: vi.fn(() => ({
        type: '',
        frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      })),
      destination: {},
      sampleRate: 44100,
    }
    vi.stubGlobal('AudioContext', vi.fn(() => mockCtx))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('starts in stopped state', () => {
    const { result } = renderHook(() => useDrumPlayer(PATRON, 70))
    expect(result.current.estado).toBe('stopped')
  })

  it('transitions to playing after iniciar', () => {
    const { result } = renderHook(() => useDrumPlayer(PATRON, 70))
    act(() => { result.current.iniciar() })
    expect(result.current.estado).toBe('playing')
  })

  it('transitions to stopped after detener', () => {
    const { result } = renderHook(() => useDrumPlayer(PATRON, 70))
    act(() => { result.current.iniciar() })
    act(() => { result.current.detener() })
    expect(result.current.estado).toBe('stopped')
  })

  it('setBpm does not throw and does not start new clock if stopped', () => {
    const { result } = renderHook(() => useDrumPlayer(PATRON, 70))
    expect(() => act(() => { result.current.setBpm(80) })).not.toThrow()
    expect(result.current.estado).toBe('stopped')
  })

  it('handles null patron gracefully', () => {
    const { result } = renderHook(() => useDrumPlayer(null, 70))
    act(() => { result.current.iniciar() })
    expect(result.current.estado).toBe('stopped')  // null patron: no-op
  })
})

describe('useDrumPlayer (pausa y reanudación)', () => {
  beforeEach(() => {
    const mockCtx = {
      currentTime: 0,
      state: 'running',
      resume: vi.fn().mockResolvedValue(undefined),
      close: vi.fn().mockResolvedValue(undefined),
      createBufferSource: vi.fn(() => ({ buffer: null, connect: vi.fn(), start: vi.fn(), stop: vi.fn() })),
      createBuffer: vi.fn(() => ({ getChannelData: vi.fn(() => new Float32Array(100)) })),
      createBiquadFilter: vi.fn(() => ({ type: '', frequency: { value: 0 }, connect: vi.fn() })),
      createGain: vi.fn(() => ({
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
      })),
      createOscillator: vi.fn(() => ({
        type: '',
        frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      })),
      destination: {},
      sampleRate: 44100,
    }
    vi.stubGlobal('AudioContext', vi.fn(() => mockCtx))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('pausa conservando el cursor y reanuda sin detener por completo', () => {
    const { result } = renderHook(() => useDrumPlayer(PATRON, 70))
    act(() => { result.current.iniciar() })
    expect(result.current.estado).toBe('playing')
    act(() => { result.current.pausar() })
    expect(result.current.estado).toBe('paused')
    act(() => { result.current.reanudar() })
    expect(result.current.estado).toBe('playing')
    act(() => { result.current.detener() })
    expect(result.current.estado).toBe('stopped')
    expect(result.current.pasoCursor).toBeNull()
  })
})
