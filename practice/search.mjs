import { normalize } from './sequence.mjs?build=4b5f6aa41d92'

export function matchesSearch(values, query) {
  const needle = normalize(query).toLowerCase()
  return values.some(value => normalize(value).toLowerCase().includes(needle))
}
