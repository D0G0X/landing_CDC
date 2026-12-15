"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { createDraft, editEvent, EventInputError } from "@/application/events/manage-events"
import { changeEventStatus } from "@/application/events/publish-event"
import type { PublicationStatus } from "@/domain/repositories/admin-events-repository"
import { getAdminEventsRepository } from "@/infrastructure/container"
import { AdminAuthorizationError, requireAdminAction } from "@/lib/admin-guard"
import { isUuid } from "@/lib/uuid"

export async function saveEvent(eventId: string | null, input: FormData) {
  let createdId: string | undefined
  try {
    const user = await requireAdminAction()
    const repository = getAdminEventsRepository()
    if (eventId === null) {
      createdId = await createDraft(repository, input)
    } else {
      if (!isUuid(eventId)) throw new EventInputError("El evento solicitado no es válido.")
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
  revalidatePublicEvents()
  return { message: "Cambios guardados." }
}

export async function changePublication(eventId: string, status: PublicationStatus) {
  try {
    await requireAdminAction(["admin"])
    if (!isUuid(eventId) || (status !== "published" && status !== "hidden")) {
      throw new EventInputError("La operación de publicación no es válida.")
    }
    await changeEventStatus(getAdminEventsRepository(), eventId, status)
  } catch (error) {
    if (error instanceof EventInputError || error instanceof AdminAuthorizationError) {
      return { error: error.message }
    }
    console.error("Error al cambiar la publicación", error)
    return { error: "No se pudo actualizar la publicación. Inténtalo de nuevo." }
  }

  revalidatePath("/admin/eventos")
  revalidatePath("/admin/eventos/" + eventId)
  revalidatePublicEvents()
  return { message: status === "published" ? "Evento publicado." : "Evento oculto." }
}

export async function setEventConfirmation(eventId: string, confirmed: boolean) {
  try {
    await requireAdminAction(["admin"])
    if (!isUuid(eventId) || typeof confirmed !== "boolean") throw new EventInputError("La confirmación del evento no es válida.")
    await getAdminEventsRepository().setConfirmation(eventId, confirmed)
  } catch (error) {
    if (error instanceof EventInputError || error instanceof AdminAuthorizationError) return { error: error.message }
    return { error: "No se pudo actualizar la confirmación del evento." }
  }
  revalidatePath("/admin/eventos")
  revalidatePath("/admin/eventos/" + eventId)
  revalidatePublicEvents()
  return { message: confirmed ? "Evento confirmado para el calendario público." : "Evento retirado del calendario público." }
}

function revalidatePublicEvents() {
  revalidatePath("/")
  revalidatePath("/eventos/[slug]", "page")
}
