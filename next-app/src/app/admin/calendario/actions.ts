"use server"
import { revalidatePath } from "next/cache"
import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminAction } from "@/lib/admin-guard"

export async function createCalendarEntry(data: FormData) {
  await requireAdminAction()
  const localTime = (name: string) => { const value = String(data.get(name) ?? ""); return value ? new Date(`${value}:00-05:00`).toISOString() : "" }
  const input = {
    spaceId: String(data.get("spaceId") ?? "") || null,
    entryType: String(data.get("entryType") ?? ""), title: String(data.get("title") ?? "").trim(), notes: String(data.get("notes") ?? "").trim(),
    startsAt: localTime("startsAt"), endsAt: localTime("endsAt"),
  }
  try {
    await nestJson("calendar/admin", { method: "POST", body: JSON.stringify(input) }, true)
    revalidatePath("/admin/calendario")
    return { ok: true, message: "Compromiso añadido al calendario operativo." }
  } catch (error) { return { ok: false, message: error instanceof Error ? error.message : "No se pudo guardar el compromiso." } }
}

export async function cancelCalendarEntry(data: FormData) {
  await requireAdminAction()
  const id = String(data.get("id") ?? "")
  await nestJson(`calendar/admin/${encodeURIComponent(id)}`, { method: "DELETE" }, true)
  revalidatePath("/admin/calendario")
}
