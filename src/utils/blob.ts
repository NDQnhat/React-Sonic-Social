export function blobUrl(b?: Blob | null): string | undefined {
  if (!b) return
  return URL.createObjectURL(b)
}
export function revokeSafe(url?: string) {
  if (url) URL.revokeObjectURL(url)
}
export function formatTime(sec: number) {
  if (!isFinite(sec)) return "0:00"
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
} 
