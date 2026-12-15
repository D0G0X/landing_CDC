import type { PublicReview } from "../lib/review-types"

const placeholderCards = [
  {
    mark: "01",
    title: "Tu encuentro",
    text: "Una idea puede convertirse en una experiencia que reúna a toda una comunidad.",
  },
  {
    mark: "02",
    title: "Tu voz",
    text: "Cada encuentro merece ser contado por quienes lo vivieron. Aquí encontrará su lugar tu voz.",
  },
  {
    mark: "03",
    title: "Tu momento",
    text: "Cada gran conversación comienza con alguien que decide hacerla posible.",
  },
  {
    mark: "04",
    title: "Tu historia",
    text: "Las primeras reseñas aprobadas de organizadores y asistentes darán vida a este espacio.",
  },
]

type PlaceholderCard = typeof placeholderCards[number]

function initialsOf(fullName: string): string {
  return (
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "•"
  )
}

function publishedLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("es-EC", {
    month: "short",
    year: "numeric",
    timeZone: "America/Guayaquil",
  })
}

function PlaceholderCard({
  card,
  duplicate = false,
}: {
  card: PlaceholderCard
  duplicate?: boolean
}) {
  return (
    <article
      className={`review-card${duplicate ? " review-card-duplicate" : ""}`}
      aria-hidden={duplicate || undefined}
    >
      <div className="review-card-top">
        <span className="review-avatar">{card.mark}</span>
        <span>HISTORIAS POR CREAR</span>
        <span className="review-star">✳</span>
      </div>
      <h3>{card.title}</h3>
      <p>{card.text}</p>
      <span className="review-card-bottom">RESEÑA REAL · PRÓXIMAMENTE</span>
    </article>
  )
}

function ReviewCard({
  review,
  duplicate = false,
}: {
  review: PublicReview
  duplicate?: boolean
}) {
  return (
    <article
      className={`review-card review-card-live${
        duplicate ? " review-card-duplicate" : ""
      }`}
      aria-hidden={duplicate || undefined}
    >
      <div className="review-card-top">
        <span className="review-avatar">{initialsOf(review.fullName)}</span>
        <span>RESEÑA APROBADA</span>
        <span
          className="review-star"
          aria-label={`${review.rating} de 5 estrellas`}
        >
          {review.rating}★
        </span>
      </div>
      <h3>{review.fullName}</h3>
      <p>{review.comment}</p>
      <span className="review-card-bottom">
        PUBLICADA · {publishedLabel(review.createdAt)}
      </span>
    </article>
  )
}

export function ReviewMarquee({ reviews = [] }: { reviews?: PublicReview[] }) {
  const hasReviews = reviews.length > 0
  const source: PlaceholderCard[] | PublicReview[] = hasReviews
    ? reviews
    : placeholderCards

  const trackA = [...source, ...source]
  const reversed = [...source].reverse()
  const trackB = [...reversed, ...reversed]

  return (
    <div
      className="reviews-marquee"
      tabIndex={0}
      role="region"
      aria-label={
        hasReviews
          ? "Carrusel de reseñas publicadas por asistentes y organizadores. Enfoca el carrusel para pausar el movimiento."
          : "Espacio reservado para futuras reseñas de eventos. Enfoca el carrusel para pausar el movimiento."
      }
    >
      <div className="marquee-column">
        <div className="marquee-track">
          {trackA.map((item, index) =>
            hasReviews ? (
              <ReviewCard
                review={item as PublicReview}
                duplicate={index >= source.length}
                key={`a-${(item as PublicReview).id}-${index}`}
              />
            ) : (
              <PlaceholderCard
                card={item as PlaceholderCard}
                duplicate={index >= source.length}
                key={`a-${index}`}
              />
            ),
          )}
        </div>
      </div>
      <div className="marquee-column marquee-column-second" aria-hidden="true">
        <div className="marquee-track reverse">
          {trackB.map((item, index) =>
            hasReviews ? (
              <ReviewCard
                review={item as PublicReview}
                key={`b-${(item as PublicReview).id}-${index}`}
              />
            ) : (
              <PlaceholderCard
                card={item as PlaceholderCard}
                key={`b-${index}`}
              />
            ),
          )}
        </div>
      </div>
      <div className="marquee-fade top" />
      <div className="marquee-fade bottom" />
    </div>
  )
}
