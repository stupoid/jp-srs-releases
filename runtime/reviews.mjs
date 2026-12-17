const day = 86400000
const intervals = [1, 3, 7, 14, 30]
const validId = id => typeof id === 'string' && /^[a-z][a-z0-9-]*$/.test(id)
const validTime = n => Number.isSafeInteger(n) && n >= 0 && n <= 8640000000000000
const origin = name => name === 'today' || name === 'learn'

function requireState(ok) {
  if (!ok) throw new Error('Invalid or unsupported review snapshot')
}

export function migrate(saved) {
  if (saved === undefined) return { version: 2, revision: 0, cards: {}, history: [], run: null }
  requireState(saved && [1, 2].includes(saved.version))
  const state = structuredClone(saved)
  if (state.version === 1) {
    state.version = 2
    state.revision = 0
  }
  const { revision, cards, history, run } = state
  requireState(validTime(revision) && cards && Object.getPrototypeOf(cards) === Object.prototype)
  for (const [id, card] of Object.entries(cards)) {
    requireState(validId(id) && validTime(card?.due) && Number.isInteger(card.step) &&
      card.step >= 0 && card.step <= intervals.length)
  }
  requireState(Array.isArray(history) && history.every(entry =>
    validId(entry?.id) && validTime(entry.time) && typeof entry.pass === 'boolean' && origin(entry.origin)))
  if (run !== null) {
    requireState(origin(run?.origin) && Array.isArray(run.queue) && run.queue.length > 0 &&
      run.queue.every(validId) && new Set(run.queue).size === run.queue.length &&
      Number.isInteger(run.total) && run.total >= run.queue.length)
  }
  return state
}

export function plan(records, state, now, termId = null) {
  const examples = new Set(records.filter(r => r.kind === 'example' && r.term === termId).map(r => r.id))
  const questions = records.filter(r => ['self', 'choice'].includes(r.kind) &&
    (!termId || r.ref === termId || examples.has(r.ref)))
  if (termId) return questions.map(r => r.id)
  const card = q => Object.hasOwn(state.cards, q.id) ? state.cards[q.id] : null
  const available = questions.filter(q => !card(q) || card(q).due <= now)
    .sort((a, b) => (card(a)?.due ?? Infinity) - (card(b)?.due ?? Infinity))
  const selected = available.slice(0, 10)
  if (selected.length && !selected.some(q => q.kind === 'self')) {
    const productive = available.find(q => q.kind === 'self')
    if (productive) selected[selected.length - 1] = productive
  }
  return selected.map(q => q.id)
}

export function transition(saved, action, records, now) {
  const state = migrate(saved)
  if (action.revision !== state.revision) throw new Error('Stale review')
  if (origin(action.type)) {
    if (state.run) throw new Error('Already studying')
    const term = action.type === 'learn' ? action.term : null
    if (action.type === 'learn' && !records.some(r => r.kind === 'term' && r.id === term)) {
      throw new Error('Unknown term')
    }
    const queue = plan(records, state, now, term)
    if (!queue.length) throw new Error('No matching questions')
    state.run = { origin: action.type, queue, total: queue.length }
  } else if (action.type === 'answer' && state.run?.queue[0] === action.id &&
    typeof action.pass === 'boolean' && validTime(now) && records.some(q =>
      q.id === action.id && ['self', 'choice'].includes(q.kind))) {
    const { id, pass } = action
    const previous = Object.hasOwn(state.cards, id) ? state.cards[id].step : 0
    const step = pass ? Math.min(intervals.length, previous + 1) : 0
    state.cards[id] = { step, due: now + day * (intervals[step - 1] ?? 1) }
    state.history.push({ id, pass, time: now, origin: state.run.origin })
    state.run.queue.shift()
    if (!state.run.queue.length) state.run = null
  } else throw new Error('Unauthorized review action')
  state.revision++
  return migrate(state)
}
