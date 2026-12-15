/**
 * Síntesis simple de voces de batería usando Web Audio API.
 * No usa muestras grabadas; produce tonos sintéticos distintos por instrumento.
 */

export type VozBateria = 'hi_hat' | 'snare' | 'kick' | string

export function tocarVoz(ctx: AudioContext, voz: VozBateria, tiempo: number): void {
  switch (voz) {
    case 'hi_hat':
      tocarHiHat(ctx, tiempo)
      break
    case 'snare':
      tocarSnare(ctx, tiempo)
      break
    case 'kick':
      tocarKick(ctx, tiempo)
      break
    default:
      tocarHiHat(ctx, tiempo) // fallback for unknown
      break
  }
}

function tocarHiHat(ctx: AudioContext, tiempo: number): void {
  const bufferSize = ctx.sampleRate * 0.05
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1

  const source = ctx.createBufferSource()
  source.buffer = buffer

  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = 7000

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.3, tiempo)
  gain.gain.exponentialRampToValueAtTime(0.001, tiempo + 0.05)

  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  source.start(tiempo)
  source.stop(tiempo + 0.06)
}

function tocarSnare(ctx: AudioContext, tiempo: number): void {
  // Noise burst + tone
  const bufferSize = ctx.sampleRate * 0.1
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1

  const noise = ctx.createBufferSource()
  noise.buffer = buffer

  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(0.5, tiempo)
  noiseGain.gain.exponentialRampToValueAtTime(0.001, tiempo + 0.1)

  noise.connect(noiseGain)
  noiseGain.connect(ctx.destination)
  noise.start(tiempo)
  noise.stop(tiempo + 0.11)

  // Tone
  const osc = ctx.createOscillator()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(180, tiempo)
  osc.frequency.exponentialRampToValueAtTime(100, tiempo + 0.08)

  const oscGain = ctx.createGain()
  oscGain.gain.setValueAtTime(0.4, tiempo)
  oscGain.gain.exponentialRampToValueAtTime(0.001, tiempo + 0.08)

  osc.connect(oscGain)
  oscGain.connect(ctx.destination)
  osc.start(tiempo)
  osc.stop(tiempo + 0.09)
}

function tocarKick(ctx: AudioContext, tiempo: number): void {
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(150, tiempo)
  osc.frequency.exponentialRampToValueAtTime(50, tiempo + 0.15)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(1.0, tiempo)
  gain.gain.exponentialRampToValueAtTime(0.001, tiempo + 0.15)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(tiempo)
  osc.stop(tiempo + 0.16)
}
