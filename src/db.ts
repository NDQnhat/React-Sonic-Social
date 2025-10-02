const DB_NAME = 'sonic-social'
const DB_VERSION = 1
const STORE_TRACKS = 'tracks'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_TRACKS)) {
        const store = db.createObjectStore(STORE_TRACKS, { keyPath: 'id' })
        store.createIndex('by_createdAt', 'createdAt', { unique: false })
        store.createIndex('by_title', 'title', { unique: false })
        store.createIndex('by_artist', 'artist', { unique: false })
      }
    } 
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function withStore<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => Promise<T> | T): Promise<T> {
  const db = await openDB()
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE_TRACKS, mode)
    const store = tx.objectStore(STORE_TRACKS)
    Promise.resolve(fn(store))
      .then(val => {
        tx.oncomplete = () => resolve(val)
        tx.onerror = () => reject(tx.error)
        tx.onabort = () => reject(tx.error)
      })
      .catch(reject)
  })
}

export const TracksDB = {
  async add(track: any) {
    return withStore('readwrite', store => {
      store.add(track)
      return track
    })
  },
  async put(track: any) {
    return withStore('readwrite', store => {
      store.put(track)
      return track
    })
  },
  async delete(id: string) {
    return withStore('readwrite', store => {
      store.delete(id)
      return
    })
  },
  async get(id: string) {
    return withStore('readonly', store => {
      return new Promise<any>((resolve, reject) => {
        const req = store.get(id)
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      })
    })
  },
  async all(): Promise<any[]> {
    return withStore('readonly', store => {
      return new Promise<any[]>((resolve, reject) => {
        const req = store.index('by_createdAt').openCursor(null, 'prev')
        const out: any[] = []
        req.onsuccess = () => {
          const cursor = req.result
          if (cursor) {
            out.push(cursor.value)
            cursor.continue()
          } else resolve(out)
        }
        req.onerror = () => reject(req.error)
      })
    })
  },
  async search(q: string): Promise<any[]> {
    const lc = q.trim().toLowerCase()
    if (!lc) return this.all()
    const all = await this.all()
    return all.filter((t: any) =>
      (t.title || '').toLowerCase().includes(lc) ||
      (t.artist || '').toLowerCase().includes(lc)
    )
  }
}
