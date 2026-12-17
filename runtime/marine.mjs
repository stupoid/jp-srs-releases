let ready

async function initialize() {
  const { ZenTts } = await import('../voice/dist/index.js')
  const root = new URL('../voice/', import.meta.url).href
  return ZenTts.load({
    backend: 'cpu',
    model: root + 'marine.ztm',
    modelsUrl: root + 'models',
    cpuWasmUrl: root + 'cpu/tts-cpu.wasm'
  })
}

export async function synthesize(text) {
  ready ??= initialize().catch(error => {
    ready = undefined
    throw error
  })
  const engine = await ready
  const segments = []
  let length = 0
  for await (const { pcm, sampleRate } of engine.speakStream(text)) {
    if (sampleRate !== 44100 || !pcm.length || !pcm.every(Number.isFinite)) {
      throw new Error('Invalid synthesized audio')
    }
    length += pcm.length
    if (length > 44100 * 90) throw new Error('Passage exceeds playback budget')
    segments.push(pcm)
  }
  if (!length) throw new Error('Empty speech')
  const result = new Float32Array(length)
  let offset = 0
  for (const samples of segments) {
    result.set(samples, offset)
    offset += samples.length
  }
  return result
}
