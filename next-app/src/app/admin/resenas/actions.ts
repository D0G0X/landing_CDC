"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { moderateReview } from "@/application/reviews/moderate-review"
import { requireAdminAction } from "@/lib/admin-guard"
import { getReviewsRepository } from "@/infrastructure/container"

const VALID_TABS = ["pending", "approved", "rejected"] as const

async function setReviewDecision(
  formData: FormData,
  decision: "approved" | "rejected",
) {
  await requireAdminAction()

  const id = String(formData.get("id") ?? "")
  const from = String(formData.get("from") ?? "pending")
  const safeFrom = (VALID_TABS as readonly string[]).includes(from)
    ? from
    : "pending"

  try {
    await moderateReview(getReviewsRepository(), id, decision)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "No se pudo moderar la reseña."
    redirect(
      `/admin/resenas?estado=${safeFrom}&error=${encodeURIComponent(message)}`,
    )
  }

  revalidatePath("/admin/resenas")
}

export async function approveReview(formData: FormData) {
  await setReviewDecision(formData, "approved")
}

export async function rejectReview(formData: FormData) {
  await setReviewDecision(formData, "rejected")
}

export async function verifyReview(formData: FormData) {
  await requireAdminAction()
  const id = String(formData.get("id") ?? "").trim()
  const note = String(formData.get("verificationNote") ?? "").trim()
  const from = String(formData.get("from") ?? "pending")
  const safeFrom = (VALID_TABS as readonly string[]).includes(from) ? from : "pending"
  if (!id || note.length < 10 || note.length > 1000) redirect(`/admin/resenas?estado=${safeFrom}&error=${encodeURIComponent("Registra una referencia de verificación de al menos 10 caracteres.")}`)
  try {
    const repository = getReviewsRepository()
    if (!repository.verify) throw new Error("La verificación de procedencia aún no está disponible.")
    await repository.verify(id, note)
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo verificar la procedencia."
    redirect(`/admin/resenas?estado=${safeFrom}&error=${encodeURIComponent(message)}`)
  }
  revalidatePath("/admin/resenas")
  revalidatePath("/")
}
