import { Track } from '@/types'
import { blobUrl, revokeSafe } from '@/utils/blob'

type Props = {
  track: Track
  onPlay?: (t: Track) => void
  onDelete?: (id: string) => void
}

export default function TrackCard({ track, onPlay, onDelete }: Props) {
  const cover = blobUrl(track.coverBlob)
  return (
    <div className="card">
      {cover ? (
        <img className="cover" src={cover} onLoad={(e) => revokeSafe((e.target as HTMLImageElement).src)} />
      ) : (
        <div className="cover" /> 
      )}
      <div className="card-body">
        <div style={{ fontWeight: 700 }}>{track.title}</div>
        <div className="small">{track.artist}</div>
        <div className="row" style={{ marginTop: 8 }}>
          <button className="btn" onClick={() => onPlay?.(track)}>Play</button>
          <button className="btn secondary" onClick={() => onDelete?.(track.id)}>Xóa</button>
        </div>
      </div>
    </div>
  )
}
