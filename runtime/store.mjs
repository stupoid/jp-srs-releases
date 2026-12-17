import { migrate, transition } from './reviews.mjs?build=9f9068287b14'

export function openReviews(records, clock = Date.now, factory = globalThis.indexedDB) {
  return new Promise((resolve, reject) => {
    const request = factory.open('jp-srs', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('reviews')
    request.onblocked = () => reject(new Error('Storage blocked'))
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => db.close()

      function transact(action) {
        return new Promise((done, fail) => {
          const tx = db.transaction('reviews', action ? 'readwrite' : 'readonly')
          const store = tx.objectStore('reviews')
          const get = store.get('current')
          let result, failure
          tx.oncomplete = () => done(result)
          tx.onabort = () => fail(failure ?? tx.error ?? new Error('Storage unavailable'))
          get.onsuccess = () => {
            try {
              result = action ? transition(get.result, action, records, clock()) : migrate(get.result)
              if (action) store.put(result, 'current')
            } catch (error) {
              failure = error
              tx.abort()
            }
          }
        })
      }

      resolve({
        read: () => transact(null),
        today: revision => transact({ type: 'today', revision }),
        learn: (revision, term) => transact({ type: 'learn', revision, term }),
        answer: (revision, id, pass) => transact({ type: 'answer', revision, id, pass }),
        close: () => db.close()
      })
    }
  })
}
