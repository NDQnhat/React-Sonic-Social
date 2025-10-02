import { Link, Route, Routes, useNavigate } from 'react-router-dom'
import Home from '@/pages/Home'
import Upload from '@/pages/Upload'
import Library from '@/pages/Library'
import AudioPlayer from '@/components/AudioPlayer'
import { useMemo, useState } from 'react'
import { Track } from '@/types'

export default function App() {
  const [current, setCurrent] = useState<Track | null>(null)
  const navigate = useNavigate()
  const title = useMemo(() => current ? `${current.title} • ${current.artist}` : 'Sonic Social', [current])

  return (
    <div> 
      <div className="nav">
        <div className="brand">Sonic Social</div>
        <Link to="/">Trang chủ</Link>
        <Link to="/library">Thư viện</Link>
        <Link to="/upload">Tải lên</Link>
        <div style={{ marginLeft: 'auto' }} className="small">{title}</div>
      </div>

      <Routes>
        <Route path="/" element={<Home onPlay={(t) => { setCurrent(t); }} />} />
        <Route path="/library" element={<Library onPlay={(t) => { setCurrent(t); }} />} />
        <Route path="/upload" element={<Upload />} />
      </Routes>

      <AudioPlayer track={current} onEnded={() => {
        // Bạn có thể mở rộng: tự động chơi bài tiếp theo
      }} />
    </div>
  )
}
