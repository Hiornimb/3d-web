import { appStore } from './store'

let ctx = null
let master = null
let ambience = null

function ensureContext() {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  return ctx
}

function createAmbience(c) {
  const out = c.createGain()
  out.gain.value = 1
  out.connect(master)

  const drones = [55, 82.41, 110.3].map((freq, i) => {
    const osc = c.createOscillator()
    osc.type = i === 2 ? 'triangle' : 'sine'
    osc.frequency.value = freq
    osc.detune.value = (i - 1) * 6
    const g = c.createGain()
    g.gain.value = [0.32, 0.18, 0.05][i]
    osc.connect(g).connect(out)
    osc.start()
    return osc
  })

  // Brown noise through a slowly sweeping low-pass filter: a soft cosmic wind.
  const length = c.sampleRate * 4
  const buffer = c.createBuffer(1, length, c.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    last = (last + 0.02 * white) / 1.02
    data[i] = last * 3.5
  }
  const noise = c.createBufferSource()
  noise.buffer = buffer
  noise.loop = true
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 420
  filter.Q.value = 2
  const lfo = c.createOscillator()
  lfo.frequency.value = 0.05
  const lfoGain = c.createGain()
  lfoGain.gain.value = 260
  lfo.connect(lfoGain).connect(filter.frequency)
  const noiseGain = c.createGain()
  noiseGain.gain.value = 0.5
  noise.connect(filter).connect(noiseGain).connect(out)
  noise.start()
  lfo.start()

  return {
    stop() {
      drones.forEach((o) => o.stop())
      noise.stop()
      lfo.stop()
      out.disconnect()
    },
  }
}

export async function setSoundEnabled(on) {
  appStore.set({ soundOn: on })
  if (on) {
    const c = ensureContext()
    if (!c) return
    if (c.state === 'suspended') await c.resume()
    if (!ambience) ambience = createAmbience(c)
    master.gain.cancelScheduledValues(c.currentTime)
    master.gain.setTargetAtTime(0.16, c.currentTime, 0.6)
    playTone({ freq: 660, to: 990, duration: 0.18, volume: 0.25 })
  } else if (ctx) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.25)
  }
}

function playTone({ freq, to, duration, volume, type = 'sine' }) {
  if (!ctx || !appStore.get().soundOn) return
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + duration)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(volume, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(g).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + duration + 0.02)
}

export const sfx = {
  click: () => playTone({ freq: 880, to: 440, duration: 0.14, volume: 0.07 }),
  hover: () => playTone({ freq: 1800, to: 1500, duration: 0.05, volume: 0.012, type: 'triangle' }),
  whoosh: () => playTone({ freq: 220, to: 70, duration: 0.5, volume: 0.06, type: 'sawtooth' }),
}
