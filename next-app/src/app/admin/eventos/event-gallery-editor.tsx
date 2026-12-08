"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState, useTransition, type FormEvent } from "react"
import type { EventImage } from "@/domain/entities/event"
import { allowedPhotoTypes, maxPhotoBytes } from "@/domain/entities/event-photo"
import { adminEventPhotoUrl } from "@/lib/event-photo-url"
import { changeEventGallery } from "./gallery-actions"

type Photo = Pick<EventImage, "id" | "altText" | "isCover">
type PendingPhoto = { id: string; file: File; altText: string; error?: string }

export function EventGalleryEditor({ eventId, images, editable, published }: {
  eventId: string
  images: Photo[]
  editable: boolean
  published: boolean
}) {
  const router = useRouter()
  const [queue, setQueue] = useState<PendingPhoto[]>([])
  const [pending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<{ error?: string; message?: string }>({})

  function selectFiles(files: File[]) {
    const valid = files.filter((file) => file.size && file.size <= maxPhotoBytes && allowedPhotoTypes.includes(file.type))
    setQueue((current) => current.concat(valid.map((file) => ({ id: crypto.randomUUID(), file, altText: "" }))))
    setFeedback(valid.length === files.length ? {} : { error: "Se omitieron archivos. Selecciona imágenes JPEG, PNG o WebP de hasta 4 MiB." })
  }

  function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFeedback({})
    startTransition(async () => {
      const remaining: PendingPhoto[] = []
      for (const photo of queue) {
        const body = new FormData()
        body.set("photo", photo.file)
        body.set("imageId", photo.id)
        body.set("altText", photo.altText)
        try {
          const response = await fetch("/api/admin/eventos/" + eventId + "/imagenes", {
            method: "POST", headers: { "X-Event-Upload": "1" }, body,
          })
          const result = await response.json().catch(() => null)
          if (!response.ok || !result?.ok) throw new Error(result?.error ?? "No se pudo subir esta foto.")
        } catch (error) {
          remaining.push({ ...photo, error: error instanceof Error ? error.message : "No se pudo subir esta foto." })
        }
      }
      setQueue(remaining)
      if (remaining.length < queue.length) router.refresh()
      setFeedback(remaining.length ? { error: "Puedes volver a intentar las fotos que quedaron pendientes." } :
        { message: "Fotos guardadas." })
    })
  }

  function change(input: Parameters<typeof changeEventGallery>[1]) {
    setFeedback({})
    startTransition(async () => {
      try {
        const result = await changeEventGallery(eventId, input)
        if (result.error) {
          setFeedback({ error: result.error })
        } else {
          setFeedback({ message: "Galería actualizada." })
        }
      } catch {
        setFeedback({ error: "No se pudo guardar la galería. Inténtalo de nuevo." })
      }
      router.refresh()
    })
  }

  function move(from: number, to: number) {
    const order = images.map((photo) => photo.id)
    const [id] = order.splice(from, 1)
    order.splice(to, 0, id)
    change({ operation: "order", order })
  }

  return (
    <section className="event-admin-gallery" aria-labelledby="event-gallery-heading" aria-busy={pending}>
      <h2 id="event-gallery-heading">Galería</h2>
      {editable && (
        <form onSubmit={upload}>
          <label className="event-admin-label">
            Seleccionar fotos
            <input aria-describedby="event-photo-limits" type="file" multiple accept={allowedPhotoTypes.join(",")}
              disabled={pending} onChange={(e) => {
                selectFiles(Array.from(e.currentTarget.files ?? []))
                e.currentTarget.value = ""
              }} />
          </label>
          <p id="event-photo-limits" className="muted">JPEG, PNG o WebP. Hasta 4 MiB por foto.</p>
          {queue.map((photo) => (
            <div className="event-upload-row" key={photo.id}>
              <label className="event-admin-label">
                Texto alternativo de {photo.file.name}
                <input value={photo.altText} required maxLength={300} disabled={pending}
                  onChange={(e) => setQueue((current) => current.map((item) => item.id === photo.id ? { ...item, altText: e.target.value } : item))} />
              </label>
              <button type="button" className="btn btn-secondary" disabled={pending}
                onClick={() => setQueue((current) => current.filter((item) => item.id !== photo.id))}>
                Quitar de la selección
              </button>
              {photo.error && <p className="event-error">{photo.error}</p>}
            </div>
          ))}
          {queue.length > 0 && <button className="btn" type="submit" disabled={pending}>{pending ? "Guardando…" : "Subir fotos"}</button>}
        </form>
      )}
      {feedback.error && <p className="event-error" role="alert">{feedback.error}</p>}
      {feedback.message && <p role="status">{feedback.message}</p>}
      {images.length === 0 && <p className="empty">Este evento todavía no tiene fotos.</p>}
      {images.length > 0 && (
        <ol className="event-admin-photos">
          {images.map((image, index) => (
            <li key={image.id}>
              <Image src={adminEventPhotoUrl(eventId, image.id)} alt={image.altText}
                width={320} height={200} unoptimized />
              <div className="event-photo-info">
                {image.isCover && <span className="event-status">Portada</span>}
                {editable && (
                  <>
                    <form key={image.altText} className="event-alt-form" onSubmit={(e) => {
                      e.preventDefault()
                      const altText = String(new FormData(e.currentTarget).get("altText") ?? "")
                      change({ operation: "alt", imageId: image.id, altText })
                    }}>
                      <label className="event-admin-label">
                        Texto alternativo de la foto {index + 1}
                        <input name="altText" defaultValue={image.altText} required maxLength={300} disabled={pending} />
                      </label>
                      <button type="submit" className="btn btn-secondary" disabled={pending}>Guardar texto</button>
                    </form>
                    <div className="event-photo-buttons" role="group" aria-label={"Acciones para la foto " + (index + 1)}>
                      <button type="button" disabled={pending || index === 0} onClick={() => move(index, index - 1)}>Subir posición</button>
                      <button type="button" disabled={pending || index === images.length - 1} onClick={() => move(index, index + 1)}>Bajar posición</button>
                      {!image.isCover && <button type="button" disabled={pending} onClick={() => change({ operation: "cover", imageId: image.id })}>Elegir como portada</button>}
                      <button type="button" disabled={pending || (published && image.isCover)}
                        title={published && image.isCover ? "Elige otra portada antes de quitar esta foto" : undefined}
                        onClick={() => {
                          if (window.confirm("¿Quitar esta foto de la galería?")) change({ operation: "remove", imageId: image.id })
                        }}>Quitar foto</button>
                    </div>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
