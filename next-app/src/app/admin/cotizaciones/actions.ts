"use server"
import { revalidatePath } from "next/cache"
import { isStatus } from "@/application/quotations/validation"
import { getAdminQuotationsRepository } from "@/infrastructure/container"
import { requireAdminAction } from "@/lib/admin-guard"

export async function updateQuotation(id: string, version: string, data: FormData) {
  await requireAdminAction()
  const status = data.get("status")
  const notes = data.get("notes")
  if (!isStatus(status) || typeof notes !== "string" || notes.length > 4000)
    return { ok: false, message: "Revisa el estado y las notas (máximo 4000 caracteres)." }
  try {
    const updated = await getAdminQuotationsRepository().update(id, version, status, notes.trim())
    if (!updated) return { ok: false, message: "La solicitud cambió. Recarga la página para revisar la última versión." }
  } catch { return { ok: false, message: "No se pudieron guardar los cambios." } }
  revalidatePath("/admin/cotizaciones")
  return { ok: true, message: "Cambios guardados." }
}
