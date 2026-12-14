import test from "node:test"
import assert from "node:assert/strict"
import {
  moderateReview,
  isReviewDecision,
  ReviewModerationError,
} from "./moderate-review.ts"
import type { ReviewsRepository } from "../../domain/repositories/reviews-repository"

function fakeReviewsRepo() {
  const moderated: Array<{ id: string; status: string }> = []
  const repository: ReviewsRepository = {
    async create() {
      return { id: "rev-1" }
    },
    async listByStatus() {
      return []
    },
    async moderate(id: string, status: string) {
      moderated.push({ id, status })
    },
  }
  return { repository, moderated }
}

test("isReviewDecision solo acepta approved o rejected", () => {
  assert.equal(isReviewDecision("approved"), true)
  assert.equal(isReviewDecision("rejected"), true)
  assert.equal(isReviewDecision("pending"), false)
  assert.equal(isReviewDecision("otro"), false)
  assert.equal(isReviewDecision(undefined), false)
})

test("rechaza un id vacío sin tocar el repositorio", async () => {
  const { repository, moderated } = fakeReviewsRepo()

  await assert.rejects(
    () => moderateReview(repository, "   ", "approved"),
    (error: unknown) =>
      error instanceof ReviewModerationError && error.field === "id",
  )
  assert.equal(moderated.length, 0)
})

test("rechaza una decisión inválida sin tocar el repositorio", async () => {
  const { repository, moderated } = fakeReviewsRepo()

  await assert.rejects(
    () =>
      moderateReview(repository, "rev-1", "pendiente" as unknown as "approved"),
    (error: unknown) =>
      error instanceof ReviewModerationError && error.field === "decision",
  )
  assert.equal(moderated.length, 0)
})

test("modera la reseña con la decisión indicada", async () => {
  const { repository, moderated } = fakeReviewsRepo()

  await moderateReview(repository, "  rev-9  ", "rejected")

  assert.deepEqual(moderated, [{ id: "rev-9", status: "rejected" }])
})
