import { normalize } from './sequence.mjs?build=5d58f2d20d2e'

export function matchesSearch(values, query) {
  const needle = normalize(query).toLowerCase()
  return values.some(value => normalize(value).toLowerCase().includes(needle))
}
