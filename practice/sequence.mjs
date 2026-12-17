// Fixed example indices keep the worked example, checks and optional repair distinct.
export function sequence(bank) {
  const at = (n, filter) => bank.find(q => q.exampleIndex === n && q.scope === 'example' && filter(q))
  return [
    at(1, q => q.options?.length),
    at(2, q => q.typed && q.type !== 'listening_cloze_type') || at(2, q => q.options?.length),
    at(3, q => q.type === 'listening_cloze_type'),
    at(4, q => q.options?.length)
  ]
}

export function groups(items) {
  return {
    social: items.filter(i => i.pack.startsWith('conv-core-sns-') || i.pack === 'modern'),
    talk: items.filter(i => i.level === 'Conversational'),
    ...Object.fromEntries(['N5','N4','N3','N2','N1'].map(l => [l, items.filter(i => i.level === l)]))
  }
}

export function normalize(value) {
  return value.trim().normalize('NFKC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))
}
export function optionOrder(storyId, question) {
  // Use stable IDs so translation, ruby and audio toggles never move an answer.
  let state = 2166136261
  for (const c of storyId + '/' + question.id) state = Math.imul(state ^ c.charCodeAt(0), 16777619)
  const indices = question.options.map((_, i) => i)
  for (let i = indices.length - 1; i > 0; i--) {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    const j = (state >>> 0) % (i + 1)
    const other = indices[j]
    indices[j] = indices[i]
    indices[i] = other
  }
  return indices
}
