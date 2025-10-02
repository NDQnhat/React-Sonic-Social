import { useEffect, useState } from 'react'
import { TracksDB } from '@/db'
import { Track } from '@/types'
import TrackCard from '@/components/TrackCard'

type Props = { onPlay?: (t: Track) => void }

export default function Home({ onPlay }: Props) {
  const [recent, setRecent] = useState<Track[]>([])
  useEffect(() => {
    TracksDB.all().then(setRecent)
  }, [])
  return (
    <div className="container">
      <h2>Khám phá</h2>
      <div className="grid" style={{ marginTop: 16 }}>
        {recent.map(t => <TrackCard key={t.id} track={t} onPlay={onPlay} />)}
      </div>
    </div>
  ) 
}
