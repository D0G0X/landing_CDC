"use client"

import Image from "next/image"
import { useState } from "react"
import type { EventImage } from "@/domain/entities/event"
import { publicEventPhotoUrl } from "@/lib/event-photo-url"

export function EventGallery({ slug, photos }: { slug: string; photos: Pick<EventImage, "id" | "altText" | "storagePath">[] }) {
  const [selectedId, setSelectedId] = useState<string>()
  const activeIndex = Math.max(0, photos.findIndex((photo) => photo.id === selectedId))
  const photo = photos[activeIndex]
  const photoSrc = (item: (typeof photos)[number]) => item.storagePath.startsWith("/media/") ? item.storagePath : publicEventPhotoUrl(slug, item.id)
  if (!photo) return null

  return (
    <section className="section public-event-gallery" aria-labelledby="public-event-gallery-heading">
      <h2 id="public-event-gallery-heading">Galería</h2>
      <figure>
        <Image className="public-event-main-photo" src={photoSrc(photo)} alt={photo.altText}
          width={1600} height={1000} unoptimized />
        {photos.length > 1 && <figcaption aria-live="polite">Foto {activeIndex + 1} de {photos.length}</figcaption>}
      </figure>
      {photos.length > 1 && (
        <ol className="public-event-thumbnails" aria-label="Fotos del evento">
          {photos.map((item, index) => (
            <li key={item.id}>
              <button type="button" aria-pressed={index === activeIndex}
                aria-label={"Ver foto " + (index + 1) + " · " + item.altText} onClick={() => setSelectedId(item.id)}>
                <Image src={photoSrc(item)} alt="" width={120} height={80} unoptimized />
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
