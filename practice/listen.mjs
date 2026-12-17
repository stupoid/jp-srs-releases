const sampleRate = 44100

function playBuffer(engine, pcm, speed, signal, onStart) {
  return new Promise((resolve, reject) => {
    const buffer = engine.createBuffer(1, pcm.length, sampleRate)
    buffer.copyToChannel(pcm, 0)
    const source = engine.createBufferSource()
    source.buffer = buffer
    source.playbackRate.value = speed

    const cleanup = () => {
      source.onended = null
      signal.removeEventListener('abort', cancel)
      source.disconnect()
    }
    const cancel = () => {
      cleanup()
      source.stop()
      resolve()
    }
    source.onended = () => {
      cleanup()
      resolve()
    }
    try {
      source.connect(engine.destination)
      source.start()
    } catch (error) {
      cleanup()
      reject(error)
      return
    }
    signal.addEventListener('abort', cancel, { once: true })
    onStart()
  })
}

export function createPracticeAudio(synthesize, createContext = () => new AudioContext({ sampleRate })) {
  let engine
  return async (sentences, { signal, speed = 1, onSentence = () => {} }) => {
    if (signal.aborted) return
    engine ??= createContext()
    await engine.resume()
    for (const [index, text] of sentences.entries()) {
      if (signal.aborted) return
      const pcm = await synthesize(text)
      if (signal.aborted) return
      await playBuffer(engine, pcm, speed, signal, () => onSentence(index))
    }
  }
}
