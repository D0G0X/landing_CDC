import test from "node:test"
import assert from "node:assert/strict"
import {
  submitReview,
  validateReviewInput,
  ReviewValidationError,
} from "./submit-review.ts"
import type {
  ReviewInput,
  ReviewsRepository,
} from "../../domain/repositories/reviews-repository"

function fakeReviewsRepo() {
  const created: ReviewInput[] = []
  const repository: ReviewsRepository = {
    async create(input: ReviewInput) {
      created.push(input)
      return { id: "rev-1" }
    },
    async listByStatus() {
      return []
    },
    async moderate() {},
  }
  return { repository, created }
}

const validInput: ReviewInput = {
  fullName: "María Pérez",
  rating: 5,
  comment: "Excelente espacio para nuestro evento.",
}

test("rechaza un nombre vacío", () => {
  assert.throws(
    () => validateReviewInput({ ...validInput, fullName: "   " }),
    (error: unknown) =>
      error instanceof ReviewValidationError && error.field === "fullName",
  )
})

test("rechaza un nombre mayor al límite", () => {
  assert.throws(
    () => validateReviewInput({ ...validInput, fullName: "a".repeat(101) }),
    (error: unknown) =>
      error instanceof ReviewValidationError && error.field === "fullName",
  )
})

test("rechaza calificaciones fuera de rango o no enteras", () => {
  for (const rating of [0, 6, 2.5, Number.NaN]) {
    assert.throws(
      () => validateReviewInput({ ...validInput, rating }),
      (error: unknown) =>
        error instanceof ReviewValidationError && error.field === "rating",
      `rating=${rating}`,
    )
  }
})

test("rechaza un comentario vacío", () => {
  assert.throws(
    () => validateReviewInput({ ...validInput, comment: "  " }),
    (error: unknown) =>
      error instanceof ReviewValidationError && error.field === "comment",
  )
})

test("rechaza un comentario mayor al límite", () => {
  assert.throws(
    () => validateReviewInput({ ...validInput, comment: "a".repeat(2001) }),
    (error: unknown) =>
      error instanceof ReviewValidationError && error.field === "comment",
  )
})

test("normaliza los espacios y envía la reseña al repositorio", async () => {
  const { repository, created } = fakeReviewsRepo()

  const result = await submitReview(repository, {
    fullName: "  Juan Torres  ",
    rating: 4,
    comment: "  Muy buen servicio.  ",
  })

  assert.deepEqual(result, { id: "rev-1" })
  assert.deepEqual(created, [
    { fullName: "Juan Torres", rating: 4, comment: "Muy buen servicio." },
  ])
})

test("no toca el repositorio cuando la entrada es inválida", async () => {
  const { repository, created } = fakeReviewsRepo()

  await assert.rejects(
    () => submitReview(repository, { ...validInput, rating: 0 }),
    ReviewValidationError,
  )
  assert.equal(created.length, 0)
})
