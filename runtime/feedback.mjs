import { escapeText as e, button, target } from './presentation.mjs?build=bd5692cece52'

export function verdict(question, choice) {
  if (question.kind !== 'choice' || (choice !== '' && !question.options.includes(choice))) {
    throw new Error('No objective answer')
  }
  return question.answer === choice
}

export function questionView(q, ref, locale, w, response, draft, last) {
  const support = q.support[locale]
  const self = q.kind === 'self'
  const prompt = '<span class="eyebrow">' + (self ? w.recall : w.choice) +
    '</span><h2>' + e(support.prompt) + '</h2>'
  const example = target(ref, w)
  if (!self) {
    if (response === null) return prompt + example +
      q.options.map(id => button('choose', support.options[id], 'option', id)).join('') +
      button('choose', w.unsure, 'quiet')
    return prompt + example + '<div class="notice" role="status"><strong>' +
      (verdict(q, response) ? w.correct : w.solution) + ' · ' + e(support.options[q.answer]) +
      '</strong><p>' + e(support.explanation) + '</p></div>' + button('record', last ? w.end : w.next)
  }
  if (response === null) return prompt + '<label>' + w.answer +
    '<textarea lang="ja" maxlength="280" autocomplete="off" id="draft">' + e(draft) +
    '</textarea></label><p class="muted">' + w.privacy + '</p>' + button('reveal', w.reveal)
  return prompt + (draft ? '<blockquote lang="ja">' + e(draft) + '</blockquote>' : '') +
    '<strong>' + w.check + '</strong>' + example +
    '<p>' + e(support.explanation) + '</p>' + button('remember', w.recalled) +
    button('again', w.retry, 'outline')
}
