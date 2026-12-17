import { button, escapeText as e, listen, target } from './presentation.mjs?build=9f9068287b14'
import { verdict } from './feedback.mjs?build=9f9068287b14'

const box = html => '<article class="panel inset">' + html + '</article>'
const note = text => '<p class="muted">' + e(text) + '</p>'

export function libraryView({ records, screen, selected, choice, locale, w, canLearn }) {
  const story = screen === 'stories'
  const rows = records.filter(r => r.kind === (story ? 'story' : 'term'))
  const entry = rows.find(r => r.id === selected)
  if (!entry) return rows.map(r => {
    const info = r.support[locale]
    return box((story ? '<h2>' + e(info.title) + '</h2>' + note(info.summary) :
      target(r, w) + note(info.gloss)) + button('open', story ? w.reading : w.preview, 'outline', r.id))
  }).join('') || box(w.empty)

  const info = entry.support[locale]
  const back = button('list', w.returnList, 'quiet')
  if (story) return box('<h2>' + e(info.title) + '</h2><div class="passage" lang="ja">' +
    e(entry.target) + '</div>' + listen(entry, w) + '<details><summary>' + w.support + '</summary>' +
    '<p lang="ja">' + e(entry.reading) + '</p>' + (info.translation ? note(info.translation) : '') +
    '</details>') + back

  const example = records.find(r => r.kind === 'example' && r.term === entry.id)
  const q = records.find(r => r.kind === 'choice' && (r.ref === entry.id || r.ref === example?.id))
  if (screen === 'quiz' && q) {
    const prompt = q.support[locale]
    const result = choice === null ? q.options.map(id =>
      button('try', prompt.options[id], 'option', id)).join('') + button('try', w.unsure, 'quiet') :
      '<div class="notice" role="status">' + (verdict(q, choice) ? w.correct : w.solution) +
      ' · ' + e(prompt.options[q.answer]) + note(prompt.explanation) + '</div>'
    return box(note(w.practice) + '<h2>' + e(prompt.prompt) + '</h2>' + target(q.ref === entry.id ? entry : example, w) + result) + back
  }

  const exampleView = example ? '<hr><span class="eyebrow">' + w.example + '</span>' + target(example, w) +
    note(example.support[locale].translation ?? example.support[locale].explanation) : ''
  const eligible = q || records.some(r => r.kind === 'self' &&
    (r.ref === entry.id || r.ref === example?.id))
  return box(note(w.practice) + target(entry, w) + '<strong>' + e(info.gloss) + '</strong>' +
    note(info.notes) + exampleView + (q ? button('quiz', w.quiz, 'outline') : '') +
    (eligible && canLearn ? button('learn', w.learn, 'primary', entry.id) :
      eligible ? button('back', w.continueRun) : '')) + back
}
