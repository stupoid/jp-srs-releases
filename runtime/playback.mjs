import { synthesize } from './marine.mjs?build=5f5e81d08416'

export class ClipCache {
  #entries = new Map()
  #used = 0
  #limit

  constructor(limit = 16 * 1024 * 1024) { this.#limit = limit }

  get bytes() { return this.#used }

  get(key) {
    const clip = this.#entries.get(key)
    if (clip) {
      this.#entries.delete(key)
      this.#entries.set(key, clip)
    }
    return clip
  }

  put(key, samples) {
    if (!(samples instanceof Float32Array) || samples.length === 0) throw new Error('Invalid audio')
    if (this.#entries.has(key)) this.#drop(key)
    if (samples.byteLength > this.#limit) return
    while (this.#used + samples.byteLength > this.#limit) this.#drop(this.#entries.keys().next().value)
    this.#entries.set(key, samples)
    this.#used += samples.byteLength
  }

  #drop(key) {
    this.#used -= this.#entries.get(key).byteLength
    this.#entries.delete(key)
  }
}

export function createPlayer() {
  const cache = new ClipCache()
  let context, source, epoch = 0
  function stop() {
    epoch++
    source?.stop()
    source = undefined
  }
  async function play(record, onEnd) {
    stop()
    const ticket = epoch
    context ??= new AudioContext({ sampleRate: 44100 })
    await context.resume()
    const { audio } = record
    const term = audio.mode === 'term'
    const key = term ? 'term/' + audio.key : 'marine/' + audio.text
    let samples = cache.get(key)
    if (!samples) {
      if (term) {
        const response = await fetch('./generated/audio/' + audio.key + '.wav')
        if (!response.ok) throw new Error('Missing audio')
        const decoded = await context.decodeAudioData(await response.arrayBuffer())
        samples = decoded.getChannelData(0)
      } else {
        samples = await synthesize(audio.text)
      }
      cache.put(key, samples)
    }
    if (ticket !== epoch) return
    const buffer = context.createBuffer(1, samples.length, 44100)
    buffer.copyToChannel(samples, 0)
    source = context.createBufferSource()
    source.buffer = buffer
    source.connect(context.destination)
    source.onended = () => {
      if (ticket === epoch) {
        source = undefined
        onEnd()
      }
    }
    source.start()
  }
  return { play, stop }
}
