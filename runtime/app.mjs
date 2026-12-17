import { createPlayer } from './playback.mjs?build=409b964dc17a'
import { libraryView } from './library.mjs?build=409b964dc17a'
import { copy } from './words.mjs?build=409b964dc17a'
import { language } from './preferences.mjs?build=409b964dc17a'
import { plan } from './reviews.mjs?build=409b964dc17a'
import { openReviews } from './store.mjs?build=409b964dc17a'
import { questionView, verdict } from './feedback.mjs?build=409b964dc17a'
import { button } from './presentation.mjs?build=409b964dc17a'

const credit = document.querySelector('#voice-credit')
credit.href = 'https://zenryokukikai.com'
const player = createPlayer()
let audioButton

function stopAudio() {
  player.stop()
  if (audioButton) {
    audioButton.textContent = '▷  ' + copy(locale).play
    delete audioButton.dataset.playing
    audioButton = null
  }
}

async function listen(control) {
  const previous = audioButton
  stopAudio()
  if (previous === control) return
  audioButton = control
  const w = copy(locale)
  control.textContent = w.preparing
  try {
    await player.play(find(control.dataset.id), stopAudio)
    if (control === audioButton) {
      control.textContent = w.stop
      control.dataset.playing = 'true'
    }
  } catch {
    if (control === audioButton) {
      stopAudio()
      control.textContent = w.failed
      control.dataset.playing = 'failed'
    }
  }
}

const main = document.querySelector('main')
const picker = document.querySelector('#language')
let locale = language()
let records = []
let store, state, problem, busy = false
let screen = 'home'
let selected = null
let response = null
let draft = ''

const find = id => records.find(record => record.id === id)
const current = () => find(state?.run?.queue[0])
const panel = content => '<section class="panel inset">' + content + '</section>'

function home(w) {
  const count = state.run?.queue.length ?? plan(records, state, Date.now()).length
  const due = Object.values(state.cards).map(card => card.due).sort((a, b) => a - b)[0]
  const next = due ? '<p>' + w.nextReview + ' · ' +
    new Date(due).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) + '</p>' : ''
  const content = count ? '<span class="eyebrow">' + w.prompts + ' · ' + count +
    '</span><h2>' + w.review + '</h2><p class="muted">' + w.hint + '</p>' +
    button('start', state.run ? w.resume : w.start) :
    '<h2>' + (records.length ? w.nothing : w.empty) + '</h2>' + next
  return '<section class="panel"><img class="landscape" width="720" style="height:auto" src="./rain.svg" alt="">' +
    '<div class="inset">' + content + '</div></section>'
}

function today(w) {
  if (screen === 'done') return panel('<h2>' + w.done + '</h2>' + button('back', w.back))
  if (screen !== 'session') return home(w)
  const q = current()
  if (!q || !find(q.ref)) return panel(w.dataError + button('back', w.back))
  const { queue, total } = state.run
  const number = total - queue.length + 1
  return panel('<div class="row">' + w.question + ' ' + number + ' / ' + total +
    '</div><progress max="' + total + '" value="' + (number - 1) + '"></progress><p></p>' +
    questionView(q, find(q.ref), locale, w, response, draft, queue.length === 1)) +
    button('back', w.pause, 'quiet')
}

function render(move = true) {
  stopAudio()
  const w = copy(locale)
  document.documentElement.lang = locale
  const library = ['stories', 'explore', 'quiz'].includes(screen)
  const section = screen === 'quiz' ? 'explore' : library ? screen : 'today'
  document.title = w[section] + ' · 日本語'
  picker.value = locale
  picker.setAttribute('aria-label', w.language)
  main.setAttribute('aria-busy', 'false')
  const error = panel('<p role="alert">' + w[problem] + '</p>' + button('reload', w.reload))
  const body = library && records.length ? libraryView({
    records, screen, selected, choice: response, locale, w, canLearn: !problem && !state?.run
  }) : problem ? error : today(w)
  const nav = ['today', 'explore', 'stories'].map(key =>
    '<button type="button" data-action="' + key + '"' +
    (key === section ? ' aria-current="page"' : '') + '>' + w[key] + '</button>').join('')
  main.innerHTML = '<nav>' + nav + '</nav><h1>' + w[section] + '</h1>' + body
  if (move) main.focus()
}

function leave(next) {
  screen = next
  draft = ''
  response = null
}

async function handle(action, id) {
  if (action === 'reload') return location.reload()
  if (['today', 'back', 'explore', 'stories', 'list'].includes(action)) {
    selected = null
    if (action === 'list') return leave(screen === 'stories' ? 'stories' : 'explore')
    return leave(['back', 'today'].includes(action) ? 'home' : action)
  }
  if (action === 'open') {
    selected = id
    return
  }
  if (action === 'quiz') return leave('quiz')
  if (action === 'try') {
    response = id
    return
  }
  if (action === 'learn' && screen === 'explore' && id === selected && !state.run) {
    state = await store.learn(state.revision, id)
    return leave('session')
  }
  if (action === 'start') {
    if (!state.run) state = await store.today(state.revision)
    return leave('session')
  }
  const q = current()
  if (screen !== 'session' || !q) return
  if (action === 'choose') response = id
  else if (action === 'reveal') response = 'shown'
  else if (response !== null && ['remember', 'again', 'record'].includes(action)) {
    const pass = q.kind === 'self' ? action === 'remember' : verdict(q, response)
    state = await store.answer(state.revision, q.id, pass)
    leave(state.run ? 'session' : 'done')
  }
}

picker.onchange = () => {
  locale = language(picker.value)
  render(false)
}
main.oninput = event => {
  if (event.target.id === 'draft') draft = event.target.value
}
main.onclick = async event => {
  const control = event.target.closest('button[data-action]')
  if (!control || busy) return
  if (control.dataset.action === 'play') return listen(control)
  busy = true
  try {
    await handle(control.dataset.action, control.dataset.id)
  } catch {
    leave('home')
    problem = 'conflict'
  } finally {
    busy = false
    render()
  }
}

async function boot() {
  picker.disabled = true
  try {
    const data = await fetch('./generated/deck.json?build=409b964dc17a')
    const deck = await data.json()
    if (!data.ok || deck.version !== 1) throw new Error()
    records = deck.packs.flatMap(pack => pack.records)
    // At equal due times, give the recognition cue before the open request.
    records.sort((a, b) => Number(a.kind === 'self') - Number(b.kind === 'self'))
    try {
      store = await openReviews(records)
      state = await store.read()
    } catch {
      problem = 'unavailable'
    }
  } catch {
    problem = 'dataError'
  }
  picker.disabled = false
  render(false)
}

boot()
