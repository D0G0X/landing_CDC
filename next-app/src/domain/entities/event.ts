export type EventStatus = "draft" | "published" | "hidden"

export interface EventImage {
  id: string
  eventId: string
  storagePath: string
  altText: string
  isCover: boolean
  displayOrder: number
  createdAt: string
}

export interface EventRecord {
  id: string
  title: string
  slug: string
  description: string
  eventDate: string | null
  eventEndDate?: string | null
  isConfirmed?: boolean
  publicVisibility?: "public" | "private"
  startTime: string | null
  endTime: string | null
  location: string
  status: EventStatus
  images: EventImage[]
}
