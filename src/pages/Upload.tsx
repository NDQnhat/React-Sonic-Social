import { useEffect, useMemo, useState } from 'react'
import { TracksDB } from '@/db'
import { Track } from '@/types'

export default function Upload() {
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [hint, setHint] = useState('')

  const coverPreview = useMemo(() => coverFile ? URL.createObjectURL(coverFile) : undefined, [coverFile])

  useEffect(() => {
    return () => { if (coverPreview) URL.revokeObjectURL(coverPreview) }
  }, [coverPreview]) 

  async function getDuration(file: File): Promise<number> {
    return new Promise((resolve) => {
      const a = document.createElement('audio')
      a.preload = 'metadata'
      a.src = URL.createObjectURL(file)
      a.onloadedmetadata = () => {
        const d = isFinite(a.duration) ? a.duration : 0
        URL.revokeObjectURL(a.src)
        resolve(d)
      }
      a.onerror = () => resolve(0)
    })
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!audioFile) { setHint('Hãy chọn file audio'); return }
    setBusy(true)
    setHint('')
    try {
      const id = crypto.randomUUID()
      const duration = await getDuration(audioFile)
      const audioBlob = audioFile.slice(0, audioFile.size, audioFile.type || 'audio/mpeg')
      const coverBlob = coverFile ? coverFile.slice(0, coverFile.size, coverFile.type || 'image/png') : null
      const track: Track = {
        id,
        title: title || audioFile.name.replace(/\.[a-z0-9]+$/i, ''),
        artist: artist || 'Unknown',
        createdAt: Date.now(),
        duration,
        uploadedBy: 'local-user',
        coverBlob,
        audioBlob
      }
      await TracksDB.add(track)
      setTitle(''); setArtist(''); setAudioFile(null); setCoverFile(null)
      setHint('Tải lên thành công!')
    } catch (e: any) {
      console.error(e)
      setHint('Không thể lưu. Có thể bộ nhớ trình duyệt đã đầy.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container">
      <h2>Tải lên bài hát</h2>
      <form onSubmit={onSubmit}>
        <label className="label">Tiêu đề</label>
        <input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Tên bài hát"/>

        <label className="label">Nghệ sĩ</label>
        <input className="input" value={artist} onChange={e => setArtist(e.target.value)} placeholder="Tên nghệ sĩ"/>

        <div className="row">
          <div style={{ flex: 1 }}>
            <label className="label">File audio (MP3/OGG/WAV)</label>
            <input className="file" type="file" accept="audio/*" onChange={e => setAudioFile(e.target.files?.[0] || null)} />
          </div>
          <div style={{ flex: 1 }}>
            <label className="label">Ảnh bìa (tùy chọn)</label>
            <input className="file" type="file" accept="image/*" onChange={e => setCoverFile(e.target.files?.[0] || null)} />
          </div>
        </div>

        {coverPreview && (
          <div style={{ marginTop: 12 }}>
            <img src={coverPreview} className="cover" style={{ width: 160, height: 160, borderRadius: 12 }} />
          </div>
        )}

        <div style={{ marginTop: 16 }}>
          <button className="btn" disabled={busy}>{busy ? 'Đang lưu...' : 'Lưu vào thư viện'}</button>
        </div>
        {hint && <div className="small" style={{ marginTop: 8 }}>{hint}</div>}
      </form>
    </div>
  )
}
