import { normalize } from './sequence.mjs?build=3479f1dc83f0'

export function matchesSearch(values, query) {
  const needle = normalize(query).toLowerCase()
  return values.some(value => normalize(value).toLowerCase().includes(needle))
}
