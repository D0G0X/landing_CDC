"use client"

import LandingPage, { type LandingEvent } from "../../../src/App"
import Image from "next/image"
import type { LandingImageProps } from "../../../src/App"
import type { PublicReview, ReviewSubmission } from "../../../src/lib/review-types"

async function loadApprovedReviews(): Promise<PublicReview[]> {
  const response = await fetch("/api/reviews", { cache: "no-store" })
  if (!response.ok) throw new Error("No se pudieron cargar las reseñas.")
  return response.json() as Promise<PublicReview[]>
}

async function sendReview(input: ReviewSubmission, options?: { honeypot?: string }) {
  const response = await fetch("/api/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, website: options?.honeypot ?? "" }),
  })
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message = typeof payload?.message === "string" ? payload.message : "No se pudo enviar la reseña. Inténtalo de nuevo."
    throw new Error(message)
  }
}

export function LandingClient({ upcomingEvents, eventArchive }: {
  upcomingEvents: LandingEvent[]
  eventArchive: LandingEvent[]
}) {
  const OptimizedLandingImage = (props: LandingImageProps) => {
    const priority = props.fetchPriority === "high"
    return <Image {...props} width={1600} height={1000} sizes="(max-width: 768px) 100vw, 75vw"
      {...(priority ? { priority: true } : { loading: props.loading ?? "lazy" })}
      unoptimized={props.src.endsWith(".svg")} />
  }
  return <LandingPage loadReviews={loadApprovedReviews} sendReview={sendReview} quoteHref="/cotizar" imageComponent={OptimizedLandingImage}
    upcomingEvents={upcomingEvents} eventArchive={eventArchive} />
}
