const key = 'jp-srs-practice-bookmarks'

export function createPracticeNotebook(conceptIds, storage = () => globalThis.localStorage) {
  const known = new Set(conceptIds)

  function read() {
    const raw = storage().getItem(key)
    let saved
    try { saved = JSON.parse(raw) } catch { return [] }
    if (!Array.isArray(saved)) return []
    return [...new Set(saved.filter(id => known.has(id)))]
  }

  return {
    ids() {
      try { return read() } catch { return [] }
    },
    set(id, saved) {
      if (!known.has(id)) return false
      try {
        const ids = new Set(read())
        if (saved) ids.add(id)
        else ids.delete(id)
        storage().setItem(key, JSON.stringify([...ids]))
        return true
      } catch { return false }
    },
    clear() {
      try {
        storage().removeItem(key)
        return true
      } catch { return false }
    }
  }
}
