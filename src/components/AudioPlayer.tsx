import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Track } from '@/types'
import { blobUrl, revokeSafe, formatTime } from '@/utils/blob'
import { PlayIcon, PauseIcon, SkipForwardIcon, SkipBackIcon, 
         VolumeHighIcon, VolumeLowIcon, VolumeMutedIcon } from './Icons'

type Props = {
  track?: Track | null
  nextTrack?: Track | null
  onEnded?: () => void
  onNextTrack?: () => void
}

export default function AudioPlayer({ track, nextTrack, onEnded, onNextTrack }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const mounted = useRef(true)

  const src = useMemo(() => blobUrl(track?.audioBlob), [track?.audioBlob])
  const coverSrc = useMemo(() => track?.coverBlob ? blobUrl(track.coverBlob) : '', [track?.coverBlob])

  // Cleanup effect
  useEffect(() => {
    return () => {
      mounted.current = false
      revokeSafe(src)
      revokeSafe(coverSrc)
    }
  }, [src, coverSrc])

  // Sửa effect xử lý sự kiện audio
  useEffect(() => {
    const a = audioRef.current
    if (!a) return

    const handlers: Record<string, EventListener> = {
      // Cập nhật thời gian hiện tại để thanh tiến độ di chuyển
      timeupdate: () => {
        if (mounted.current) {
          setTime(a.currentTime)
        }
      },
      // Cập nhật tổng thời gian khi metadata được tải
      loadedmetadata: () => {
        if (!mounted.current) return
        setDuration(isFinite(a.duration) ? a.duration : (track?.duration ?? 0))
        setLoading(false)
        // Tự động phát khi load xong
        if (playing) {
          a.play().catch(console.error)
        }
      },
      // Xử lý khi bài hát kết thúc
      ended: () => {
        if (!mounted.current) return
        setPlaying(false)
        setLoading(false)
        if (nextTrack && onNextTrack) {
          onNextTrack()
          setPlaying(true)
        }
        onEnded?.()
      },
      // Xử lý lỗi
      error: (e: Event) => {
        if (!mounted.current) return
        setError(`Không thể phát audio: ${e.type}`)
        setPlaying(false)
        setLoading(false)
      },
      // Hiển thị trạng thái loading
      waiting: () => mounted.current && setLoading(true),
      playing: () => mounted.current && setLoading(false),
      pause: () => {
        if (mounted.current) {
          setPlaying(false)
          setLoading(false)
        }
      }
    }

    Object.entries(handlers).forEach(([event, handler]) => {
      a.addEventListener(event, handler)
    })

    return () => {
      Object.entries(handlers).forEach(([event, handler]) => {
        a.removeEventListener(event, handler)
      })
    }
  }, [track?.id, onEnded, nextTrack, onNextTrack])

  // Tải lại audio khi src thay đổi
  useEffect(() => {
    const a = audioRef.current
    if (!a) return

    setTime(0)
    a.load()
  }, [src])

  // Xử lý play/pause
  useEffect(() => {
    const a = audioRef.current
    if (!a) return

    if (playing) {
      setLoading(true)
      a.play()
        .then(() => mounted.current && setLoading(false))
        .catch((err) => {
          if (!mounted.current) return
          console.error('Playback failed:', err)
          setPlaying(false)
          setError('Không thể phát audio')
        })
    } else {
      a.pause()
      setLoading(false); // Sửa lỗi: Đảm bảo nút không bị disabled khi tạm dừng
    }
  }, [playing, src])

  // Sửa lại hàm toggle play/pause
  const togglePlayPause = () => {
    const audio = audioRef.current
    if (!audio) return

    if (playing) {
      audio.pause()
      setPlaying(false)
    } else {
      setLoading(true) // Show loading state
      audio.play()
        .then(() => {
          if (mounted.current) {
            setPlaying(true)
            setLoading(false)
          }
        })
        .catch((err) => {
          console.error('Playback failed:', err)
          if (mounted.current) {
            setPlaying(false)
            setLoading(false)
            setError('Không thể phát audio')
          }
        })
    }
  }

  // Xử lý thanh tiến độ
  const handleTimeUpdate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value)
    setTime(value)
    if (audioRef.current) {
      audioRef.current.currentTime = value
    }
  }

  // Xử lý thay đổi âm lượng
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value)
    setVolume(value)
    if (audioRef.current) {
      audioRef.current.volume = value
      setIsMuted(value === 0)
    }
  }

  // Xử lý tắt/mở tiếng
  const toggleMute = () => {
    if (audioRef.current) {
      const newMutedState = !isMuted
      setIsMuted(newMutedState)
      audioRef.current.volume = newMutedState ? 0 : volume
    }
  }

  if (!track) return <div className="footer-player small">Chưa chọn bài hát</div>

  return (
    <div className="footer-player">
      <div className="player-inner">
        <div className="track-info">
          {track?.coverBlob ? (
            <img 
              className="cover" 
              src={coverSrc} 
              onLoad={() => revokeSafe(coverSrc)}
              style={{ width: '40px', height: '40px', minWidth: '40px' }}
            />
          ) : (
            <div className="cover" style={{ width: '40px', height: '40px', minWidth: '40px' }} />
          )}
          <div className="track-details">
            <div className="title">{track?.title}</div>
            <div className="artist">{track?.artist}</div>
          </div>
        </div>

        <div className="player-controls">
          <div className="progress-container">
            <input
              type="range"
              className="progress"
              min={0}
              max={duration || 0}
              step={0.1}
              value={time}
              onChange={handleTimeUpdate}
            />
            <div className="time-display">
              <span>{formatTime(time)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="controls-main">
            <button 
              className="control-btn" 
              disabled={loading} 
              onClick={() => {
                if (audioRef.current) {
                  audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10)
                }
              }}
            >
              <SkipBackIcon />
            </button>
            
            <button 
              className="control-btn primary" 
              onClick={togglePlayPause}
              disabled={!track || loading} // Chỉ disable khi không có track hoặc đang loading
            >
              {loading ? '⏳' : playing ? <PauseIcon /> : <PlayIcon />}
            </button>
            
            <button 
              className="control-btn" 
              disabled={loading} 
              onClick={() => {
                if (audioRef.current) audioRef.current.currentTime += 10
              }}
            >
              <SkipForwardIcon />
            </button>
          </div>
        </div>

        <div className="volume-control">
          <button className="control-btn" onClick={toggleMute}>
            {isMuted ? <VolumeMutedIcon /> : 
              volume > 0.5 ? <VolumeHighIcon /> : <VolumeLowIcon />}
          </button>
          <input
            type="range"
            className="volume-slider"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
          />
        </div>
      </div>
      {error && <div className="error">{error}</div>}
      <audio ref={audioRef} src={src} preload="metadata" />
    </div>
  )
}
