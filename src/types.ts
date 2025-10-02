export type Track = {
  id: string
  title: string
  artist: string
  createdAt: number
  duration: number // seconds
  uploadedBy?: string
  coverBlob?: Blob | null
  audioBlob: Blob
}

export type QueueItem = {
  id: string
} 
