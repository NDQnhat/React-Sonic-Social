import { useEffect, useState } from 'react'
import { TracksDB } from '@/db'
import { Track } from '@/types'
import TrackCard from '@/components/TrackCard'

type Props = {
  onPlay?: (t: Track) => void
}

export default function Library({ onPlay }: Props) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [q, setQ] = useState('')

  async function refresh() {
    const list = await TracksDB.search(q)
    setTracks(list)
  } 

  useEffect(() => { refresh() }, []) // initial
  useEffect(() => { const t = setTimeout(refresh, 200); return () => clearTimeout(t) }, [q])

  async function onDelete(id: string) {
    await TracksDB.delete(id)
    await refresh()
  }

  return (
    <div className="container">
      <h2>Thư viện</h2>
      <input className="search" placeholder="Tìm kiếm tiêu đề hoặc nghệ sĩ..." value={q} onChange={e => setQ(e.target.value)} />
      <div className="grid" style={{ marginTop: 16 }}>
        {tracks.map(t => (
          <TrackCard key={t.id} track={t} onPlay={onPlay} onDelete={onDelete} />
        ))}
      </div>
    </div>
  )
}
