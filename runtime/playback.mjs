import { synthesize } from './marine.mjs?build=4b5f6aa41d92'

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
  let context, source, clip, lastTerm, epoch = 0
  function stop() {
    epoch++
    if (clip) {
      clip.onended = null
      clip.pause()
      clip = undefined
    }
    source?.stop()
    source = undefined
  }
  async function play(record, onEnd) {
    stop()
    const ticket = epoch
    const { audio } = record
    if (audio.mode === 'term') {
      // Keep the last loaded term available for replay, including offline.
      const replay = lastTerm?.key === audio.key
      const element = replay ? lastTerm.element : new Audio('./generated/audio/' + audio.key + '.wav')
      if (replay) element.currentTime = 0
      clip = element
      element.onended = () => {
        if (ticket !== epoch || !element.ended) return
        element.onended = null
        clip = undefined
        onEnd()
      }
      try {
        await element.play()
        if (ticket === epoch) lastTerm = { key: audio.key, element }
      } catch (error) {
        if (ticket !== epoch) return
        if (replay) lastTerm = undefined
        stop()
        throw error
      }
      return
    }
    context ??= new AudioContext({ sampleRate: 44100 })
    await context.resume()
    const key = 'marine/' + audio.text
    let samples = cache.get(key)
    if (!samples) {
      samples = await synthesize(audio.text)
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
