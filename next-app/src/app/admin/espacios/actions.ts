"use server"
import { revalidatePath } from "next/cache"
import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminAction } from "@/lib/admin-guard"

function readSpace(data: FormData) {
  return Object.fromEntries(["name","slug","summary","description","dimensions","areaSqm","technicalFeatures","equipment","capacityData"].map((key) => [key, String(data.get(key) ?? "").trim()]))
}

export async function saveSpace(id: string | null, data: FormData) {
  await requireAdminAction()
  const method = id ? "PUT" : "POST"
  const path = id ? `spaces/admin/${encodeURIComponent(id)}` : "spaces/admin"
  try {
    await nestJson(path, { method, body: JSON.stringify(readSpace(data)) }, true)
    revalidatePath("/admin/espacios"); revalidatePath("/espacios")
    return { ok: true, message: id ? "Cambios guardados." : "Borrador de espacio creado." }
  } catch (error) { return { ok: false, message: error instanceof Error ? error.message : "No se pudo guardar el espacio." } }
}

export async function changeSpacePublication(id: string, status: "published" | "hidden") {
  await requireAdminAction(["admin"])
  try {
    await nestJson(`spaces/admin/${encodeURIComponent(id)}/publication`, { method: "POST", body: JSON.stringify({ status }) }, true)
    revalidatePath("/admin/espacios"); revalidatePath("/espacios"); revalidatePath(`/espacios/[slug]`, "page")
    return { ok: true, message: status === "published" ? "Espacio publicado." : "Espacio oculto." }
  } catch (error) { return { ok: false, message: error instanceof Error ? error.message : "No se pudo cambiar la publicación." } }
}

export async function changeSpacePublicationFromForm(data: FormData) {
  const id=String(data.get("id")??""); const status=String(data.get("status")??"")
  if(status!=="published"&&status!=="hidden") return {ok:false,message:"Estado no válido."}
  return changeSpacePublication(id,status)
}

export async function changeSpaceImage(spaceId: string, imageId: string, operation: "cover" | "remove") {
  await requireAdminAction()
  const path = `spaces/admin/${encodeURIComponent(spaceId)}/images/${encodeURIComponent(imageId)}`
  try {
    await nestJson(operation === "cover" ? `${path}/cover` : path, { method: operation === "cover" ? "POST" : "DELETE" }, true)
    revalidatePath("/admin/espacios"); revalidatePath("/espacios"); revalidatePath(`/espacios/[slug]`, "page")
    return { ok: true, message: operation === "cover" ? "Portada actualizada." : "Imagen eliminada." }
  } catch (error) { return { ok: false, message: error instanceof Error ? error.message : "No se pudo actualizar la galería." } }
}

export async function saveService(id: string | null, data: FormData) {
  await requireAdminAction()
  const input = { name: String(data.get("name") ?? "").trim(), slug: String(data.get("slug") ?? "").trim(), description: String(data.get("description") ?? "").trim() }
  try {
    await nestJson(id ? `services/admin/${encodeURIComponent(id)}` : "services/admin", { method: id ? "PUT" : "POST", body: JSON.stringify(input) }, true)
    revalidatePath("/admin/servicios"); revalidatePath("/servicios"); revalidatePath("/cotizar")
    return { ok: true, message: id ? "Servicio actualizado." : "Borrador de servicio creado." }
  } catch (error) { return { ok: false, message: error instanceof Error ? error.message : "No se pudo guardar el servicio." } }
}

export async function changeServicePublication(id: string, status: "published" | "hidden") {
  await requireAdminAction(["admin"])
  try {
    await nestJson(`services/admin/${encodeURIComponent(id)}/publication`, { method: "POST", body: JSON.stringify({ status }) }, true)
    revalidatePath("/admin/servicios"); revalidatePath("/servicios"); revalidatePath("/cotizar")
    return { ok: true, message: status === "published" ? "Servicio publicado." : "Servicio oculto." }
  } catch (error) { return { ok: false, message: error instanceof Error ? error.message : "No se pudo cambiar la publicación." } }
}

export async function changeServicePublicationFromForm(data: FormData) {
  const id=String(data.get("id")??""); const status=String(data.get("status")??"")
  if(status!=="published"&&status!=="hidden") return {ok:false,message:"Estado no válido."}
  return changeServicePublication(id,status)
}
