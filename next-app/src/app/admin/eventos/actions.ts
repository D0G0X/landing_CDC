"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { createDraft, editEvent, EventInputError } from "@/application/events/manage-events"
import { getAdminEventsRepository } from "@/infrastructure/container"
import { AdminAuthorizationError, requireAdminAction } from "@/lib/admin-guard"

export async function saveEvent(eventId: string | null, input: FormData) {
  let createdId: string | undefined
  try {
    const user = await requireAdminAction()
    const repository = getAdminEventsRepository()
    if (eventId === null) {
      createdId = await createDraft(repository, input)
    } else {
      await editEvent(repository, eventId, user.role, input)
    }
  } catch (error) {
    if (error instanceof EventInputError || error instanceof AdminAuthorizationError) {
      return { error: error.message }
    }
    console.error("Error al guardar el evento", error)
    return { error: "No se pudo guardar el evento. Inténtalo de nuevo." }
  }

  revalidatePath("/admin/eventos")
  if (createdId) redirect("/admin/eventos/" + createdId)
  revalidatePath("/admin/eventos/" + eventId)
  return { message: "Cambios guardados." }
}
