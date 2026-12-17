// Examples 0–6 cover the worked example, checks, repair, first model and challenge.
export function varietyRetrievalIndex(examples, annotations) {
  return examples.findIndex(({ audioKey, target }, index) => {
    if (index < 7 || !target) return false
    const { before, after } = annotations[audioKey]
    const includesTarget = tokens => tokens.map(token => token.t).join('').includes(target)
    return !includesTarget(before) && !includesTarget(after)
  })
}
