import { normalize } from './sequence.mjs?build=90f1961c41a2'

export function matchesSearch(values, query) {
  const needle = normalize(query).toLowerCase()
  return values.some(value => normalize(value).toLowerCase().includes(needle))
}
