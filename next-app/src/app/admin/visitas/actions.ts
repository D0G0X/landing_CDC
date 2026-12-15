"use server"
import { revalidatePath } from "next/cache"
import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminAction } from "@/lib/admin-guard"

export async function updateVisit(data: FormData) {
  await requireAdminAction()
  const id = String(data.get("id") ?? "")
  const version = String(data.get("version") ?? "")
  const status = String(data.get("status") ?? "")
  const adminNotes = String(data.get("adminNotes") ?? "")
  if (!id || !version) throw new Error("Solicitud no válida.")
  try {
    await nestJson(`visits/admin/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify({ version, status, adminNotes }) }, true)
    revalidatePath("/admin/visitas")
    return { ok: true, message: "Seguimiento actualizado." }
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "No se pudo guardar." }
  }
}
