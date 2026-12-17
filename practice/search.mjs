import { normalize } from './sequence.mjs?build=eb03113f43af'

export function matchesSearch(values, query) {
  const needle = normalize(query).toLowerCase()
  return values.some(value => normalize(value).toLowerCase().includes(needle))
}
