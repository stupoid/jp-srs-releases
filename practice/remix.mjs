function preview(template, selections) {
  const words = new Map(template.slots.map(slot => [
    slot.id, (selections.get(slot.id) || slot.options[0]).ja
  ]))
  return template.lines.map(line =>
    line.ja.replace(/\{([^}]+)\}/g, (_, id) => words.get(id))).join('\n')
}

export function renderRemixes(templates, localized, locale, selections, esc) {
  return (templates || []).map((template, index) => {
    const local = localized?.[template.id]
    const selected = selections.get(template.id) || new Map()
    const title = locale === 'ja' ? template.title : local?.titleBase || template.titleEn
    const controls = template.slots.map(slot => {
      const labels = local?.slots[slot.id]
      const options = slot.options.map(option =>
        '<option value="' + esc(option.id) + '"' +
        (option === (selected.get(slot.id) || slot.options[0]) ? ' selected' : '') + '>' +
        esc(labels?.options[option.id] || option[locale]) + '</option>').join('')
      return '<label>' + esc(labels?.labelBase || slot.label[locale]) +
        '<select data-remix="' + index + '" name="' + esc(slot.id) + '">' + options + '</select></label>'
    }).join('')
    return '<fieldset class="story-remix"><legend>' + esc(title) + '</legend>' +
      '<div class="remix-choices">' + controls + '</div>' +
      '<p class="remix-preview" lang="ja" role="status">' + esc(preview(template, selected)) + '</p></fieldset>'
  }).join('')
}

export function updateRemix(control, templates, selections) {
  const template = templates?.[control.dataset.remix]
  const slot = template?.slots.find(slot => slot.id === control.name)
  const option = slot?.options.find(option => option.id === control.value)
  if (!option) return

  const selected = selections.get(template.id) || new Map()
  selected.set(slot.id, option)
  selections.set(template.id, selected)
  control.closest('.story-remix').querySelector('.remix-preview').textContent = preview(template, selected)
}
