import { normalize } from './sequence.mjs?build=d2ab35eb43b7'

export function matchesSearch(values, query) {
  const needle = normalize(query).toLowerCase()
  return values.some(value => normalize(value).toLowerCase().includes(needle))
}
