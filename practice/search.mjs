import { normalize } from './sequence.mjs?build=ce3bc5be3bad'

export function matchesSearch(values, query) {
  const needle = normalize(query).toLowerCase()
  return values.some(value => normalize(value).toLowerCase().includes(needle))
}
