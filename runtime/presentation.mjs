export function escapeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

export function listen(record, w) {
  return button('play', '▷  ' + w.play, 'listen', record.id) +
    '<small class="muted">' + w.pending + '</small>'
}

export function target(record, w) {
  return '<div class="target" lang="ja">' + escapeText(record.target) +
    '</div><div class="reading" lang="ja">' + escapeText(record.reading) + '</div>' + listen(record, w)
}

export function button(action, text, style = 'primary', id = '') {
  return '<button type="button" data-action="' + action + '" data-id="' + escapeText(id) +
    '" class="' + style + '">' + escapeText(text) + '</button>'
}
