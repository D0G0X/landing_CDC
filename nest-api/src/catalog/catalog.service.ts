import { BadRequestException, Injectable } from "@nestjs/common"
import { randomUUID } from "node:crypto"
import { SupabaseService } from "../supabase/supabase.service"

@Injectable()
export class CatalogService {
  constructor(private readonly supabase: SupabaseService) {}

  async listSpaces() {
    const { data, error } = await this.supabase.db.from("spaces")
      .select("id,name,slug,summary,description,space_images(id,alt_text,is_cover,display_order),space_capacities(setup_type,capacity,is_verified)")
      .eq("status", "published").order("display_order").order("name")
    if (error) throw error
    return (data ?? []).map((space) => ({
      id: space.id, name: space.name, slug: space.slug, summary: space.summary, description: space.description,
      images: (space.space_images ?? []).sort((a, b) => a.display_order - b.display_order).map((image) => ({ id: image.id, altText: image.alt_text, isCover: image.is_cover, displayOrder: image.display_order })),
      capacities: (space.space_capacities ?? []).filter((capacity) => capacity.is_verified && capacity.capacity !== null).map((capacity) => ({ setupType: capacity.setup_type, capacity: capacity.capacity })),
    }))
  }

  async listAdminSpaces() {
    const { data, error } = await this.supabase.db.from("spaces").select("id,name,slug,status,summary,description,dimensions,area_sqm,technical_features,equipment,display_order,created_at,updated_at,space_images(id,alt_text,is_cover,display_order),space_capacities(id,setup_type,capacity,is_verified,source_note),space_documents(id,title,mime_type,document_kind,is_public,storage_path)")
      .order("display_order").order("name")
    if (error) throw error
    return data ?? []
  }

  async saveSpace(input: any, id?: string, role = "admin") {
    const name = typeof input.name === "string" ? input.name.trim() : ""
    const slug = typeof input.slug === "string" ? input.slug.trim() : ""
    const summary = typeof input.summary === "string" ? input.summary.trim() : ""
    const description = typeof input.description === "string" ? input.description.trim() : ""
    const dimensions = typeof input.dimensions === "string" ? input.dimensions.trim() : ""
    const areaSqm = input.areaSqm === "" || input.areaSqm == null ? null : Number(input.areaSqm)
    const lines = (value: unknown) => typeof value === "string" ? value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 40) : []
    if (!name || name.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100 || summary.length > 300 || description.length > 6000 || dimensions.length > 120 || (areaSqm !== null && (!Number.isFinite(areaSqm) || areaSqm <= 0)))
      throw new BadRequestException("Revisa el nombre, slug y detalles del espacio.")
    const payload = { name, slug, summary, description, dimensions: dimensions || null, area_sqm: areaSqm, technical_features: lines(input.technicalFeatures), equipment: lines(input.equipment) }
    const capacityRows: string[] = typeof input.capacityData === "string" ? input.capacityData.split(/\r?\n/).map((line: string) => line.trim()).filter(Boolean) : []
    if (capacityRows.length > 20) throw new BadRequestException("Registra hasta 20 configuraciones de montaje por espacio.")
    const capacities = capacityRows.map((row: string) => {
      const [setupTypeRaw, countRaw, verifiedRaw, sourceRaw] = row.split("|").map((part: string) => part?.trim() ?? "")
      const capacity = countRaw ? Number(countRaw) : null
      const verified = role === "admin" && verifiedRaw.toLocaleLowerCase() === "si"
      const sourceNote = sourceRaw.slice(0, 500)
      if (!setupTypeRaw || setupTypeRaw.length > 100 || (capacity !== null && (!Number.isInteger(capacity) || capacity < 1 || capacity > 100000)) || (verified && (!capacity || sourceNote.length < 10)))
        throw new BadRequestException("Revisa montaje, capacidad y referencia de cada fila.")
      return { setup_type: setupTypeRaw, capacity, is_verified: verified, source_note: sourceNote || null }
    })
    if (!id) {
      const { data, error } = await this.supabase.db.from("spaces").insert(payload).select("id").single()
      if (error) throw error
      await this.saveCapacities(data.id, capacities)
      return { id: data.id }
    }
    const { data: current, error: readError } = await this.supabase.db.from("spaces").select("status").eq("id", id).maybeSingle()
    if (readError) throw readError
    if (!current || (role === "editor" && current.status !== "draft")) throw new BadRequestException("Solo se pueden editar espacios en borrador con este rol.")
    const { data, error } = await this.supabase.db.from("spaces").update(payload).eq("id", id).select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new BadRequestException("No se encontró el espacio.")
    await this.saveCapacities(data.id, capacities)
    return { id: data.id }
  }

  private async saveCapacities(spaceId: string, rows: Array<{setup_type:string;capacity:number|null;is_verified:boolean;source_note:string|null}>) {
    if (!rows.length) return
    const { error } = await this.supabase.db.from("space_capacities").upsert(rows.map((row) => ({ ...row, space_id: spaceId })), { onConflict: "space_id,setup_type" })
    if (error) throw error
  }

  async changeSpaceStatus(id: string, status: string) {
    if (!/^[0-9a-f-]{36}$/i.test(id) || !["published", "hidden"].includes(status)) throw new BadRequestException("Estado de espacio no válido.")
    if (status === "published") {
      const { data: space, error: readError } = await this.supabase.db.from("spaces").select("cover_storage_path,description").eq("id", id).maybeSingle()
      if (readError) throw readError
      if (!space || !space.cover_storage_path || !space.description.trim()) throw new BadRequestException("Agrega una foto de portada y una descripción antes de publicar el espacio.")
    }
    const { data, error } = await this.supabase.db.from("spaces").update({ status }).eq("id", id).select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new BadRequestException("No se encontró el espacio.")
    return { ok: true }
  }

  async uploadSpaceImage(spaceId: string, file: { mimetype: string; size: number; buffer: Buffer }, altText: string, role: string) {
    if (!file || file.mimetype !== "image/webp" || file.size < 1 || file.size > 8 * 1024 * 1024 || typeof altText !== "string" || !altText.trim() || altText.length > 300)
      throw new BadRequestException("La imagen debe ser WebP optimizado y tener texto alternativo.")
    const { data: space, error: readError } = await this.supabase.db.from("spaces").select("status").eq("id", spaceId).maybeSingle()
    if (readError) throw readError
    if (!space || (role === "editor" && space.status !== "draft")) throw new BadRequestException("El espacio no está disponible para edición.")
    const imageId = randomUUID()
    const path = `${spaceId}/${imageId}.webp`
    const { error: storageError } = await this.supabase.db.storage.from("space-gallery").upload(path, file.buffer, { contentType: "image/webp", upsert: false })
    if (storageError) throw storageError
    const { data: images, error: listError } = await this.supabase.db.from("space_images").select("display_order").eq("space_id", spaceId).order("display_order", { ascending: false }).limit(1)
    if (listError) { await this.supabase.db.storage.from("space-gallery").remove([path]); throw listError }
    const { error: insertError } = await this.supabase.db.from("space_images").insert({ id: imageId, space_id: spaceId, storage_path: path, alt_text: altText.trim(), display_order: (images?.[0]?.display_order ?? -1) + 1 })
    if (insertError) { await this.supabase.db.storage.from("space-gallery").remove([path]); throw insertError }
    return { id: imageId }
  }

  async setSpaceCover(spaceId: string, imageId: string, role: string) {
    const { data: space, error: readError } = await this.supabase.db.from("spaces").select("status").eq("id", spaceId).maybeSingle()
    if (readError) throw readError
    if (!space || (role === "editor" && space.status !== "draft")) throw new BadRequestException("El espacio no está disponible para edición.")
    const { data: image, error: imageError } = await this.supabase.db.from("space_images").select("storage_path").eq("id", imageId).eq("space_id", spaceId).maybeSingle()
    if (imageError) throw imageError
    if (!image) throw new BadRequestException("No se encontró la foto.")
    const { error: clearError } = await this.supabase.db.from("space_images").update({ is_cover: false }).eq("space_id", spaceId)
    if (clearError) throw clearError
    const { error: setError } = await this.supabase.db.from("space_images").update({ is_cover: true }).eq("id", imageId).eq("space_id", spaceId)
    if (setError) throw setError
    const { error } = await this.supabase.db.from("spaces").update({ cover_storage_path: image.storage_path }).eq("id", spaceId)
    if (error) throw error
    return { ok: true }
  }

  async removeSpaceImage(spaceId: string, imageId: string, role: string) {
    const { data: space, error: readError } = await this.supabase.db.from("spaces").select("status").eq("id", spaceId).maybeSingle()
    if (readError) throw readError
    if (!space || (role === "editor" && space.status !== "draft")) throw new BadRequestException("El espacio no está disponible para edición.")
    const { data: image, error: imageError } = await this.supabase.db.from("space_images").select("storage_path,is_cover").eq("id", imageId).eq("space_id", spaceId).maybeSingle()
    if (imageError) throw imageError
    if (!image || (space.status === "published" && image.is_cover)) throw new BadRequestException("Elige otra portada antes de quitar esta foto.")
    const { error: deleteError } = await this.supabase.db.from("space_images").delete().eq("id", imageId)
    if (deleteError) throw deleteError
    await this.supabase.db.storage.from("space-gallery").remove([image.storage_path])
    if (image.is_cover) await this.supabase.db.from("spaces").update({ cover_storage_path: null }).eq("id", spaceId)
    return { ok: true }
  }

  async adminSpaceImagePath(spaceId: string, imageId: string) {
    const { data, error } = await this.supabase.db.from("space_images").select("storage_path").eq("space_id", spaceId).eq("id", imageId).maybeSingle()
    if (error) throw error
    return data?.storage_path ?? null
  }

  async findSpace(slug: string) {
    const { data, error } = await this.supabase.db.from("spaces")
      .select("id,name,slug,summary,description,dimensions,area_sqm,technical_features,equipment,space_images(id,alt_text,is_cover,display_order),space_capacities(setup_type,capacity,is_verified),space_documents(id,title,mime_type,document_kind,is_public)")
      .eq("slug", slug).eq("status", "published").maybeSingle()
    if (error) throw error
    if (!data) return null
    return {
      id: data.id, name: data.name, slug: data.slug, summary: data.summary, description: data.description,
      dimensions: data.dimensions, areaSqm: data.area_sqm, technicalFeatures: data.technical_features, equipment: data.equipment,
      images: (data.space_images ?? []).sort((a, b) => a.display_order - b.display_order).map((image) => ({ id: image.id, altText: image.alt_text, isCover: image.is_cover, displayOrder: image.display_order })),
      capacities: (data.space_capacities ?? []).filter((capacity) => capacity.is_verified && capacity.capacity !== null).map((capacity) => ({ setupType: capacity.setup_type, capacity: capacity.capacity })),
      documents: (data.space_documents ?? []).filter((document) => document.is_public).map((document) => ({ id: document.id, title: document.title, mimeType: document.mime_type, kind: document.document_kind })),
    }
  }

  async listServices() {
    const { data, error } = await this.supabase.db.from("services").select("id,name,slug,description,image_storage_path,display_order")
      .eq("status", "published").order("display_order").order("name")
    if (error) throw error
    return data ?? []
  }

  async listAdminServices() {
    const { data, error } = await this.supabase.db.from("services").select("id,name,slug,description,status,display_order,image_storage_path").order("display_order").order("name")
    if (error) throw error
    return data ?? []
  }

  async uploadServiceImage(serviceId: string, file: { mimetype: string; size: number; buffer: Buffer }, role: string) {
    if (!file || file.mimetype !== "image/webp" || file.size < 1 || file.size > 8 * 1024 * 1024) throw new BadRequestException("La imagen debe ser WebP optimizado y pesar hasta 8 MiB.")
    const { data: service, error: readError } = await this.supabase.db.from("services").select("status,image_storage_path").eq("id", serviceId).maybeSingle()
    if (readError) throw readError
    if (!service || (role === "editor" && service.status !== "draft")) throw new BadRequestException("El servicio no está disponible para edición.")
    const path = `${serviceId}/${randomUUID()}.webp`
    const { error: storageError } = await this.supabase.db.storage.from("service-gallery").upload(path, file.buffer, { contentType: "image/webp", upsert: false })
    if (storageError) throw storageError
    const { error: updateError } = await this.supabase.db.from("services").update({ image_storage_path: path }).eq("id", serviceId)
    if (updateError) { await this.supabase.db.storage.from("service-gallery").remove([path]); throw updateError }
    if (service.image_storage_path) await this.supabase.db.storage.from("service-gallery").remove([service.image_storage_path])
    return { ok: true }
  }

  async removeServiceImage(serviceId: string, role: string) {
    const { data: service, error } = await this.supabase.db.from("services").select("status,image_storage_path").eq("id", serviceId).maybeSingle()
    if (error) throw error
    if (!service || (role === "editor" && service.status !== "draft")) throw new BadRequestException("El servicio no está disponible para edición.")
    if (!service.image_storage_path) return { ok: true }
    const { error: updateError } = await this.supabase.db.from("services").update({ image_storage_path: null }).eq("id", serviceId)
    if (updateError) throw updateError
    await this.supabase.db.storage.from("service-gallery").remove([service.image_storage_path])
    return { ok: true }
  }

  async adminServiceImagePath(serviceId: string) {
    const { data, error } = await this.supabase.db.from("services").select("image_storage_path").eq("id", serviceId).maybeSingle()
    if (error) throw error
    return data?.image_storage_path ?? null
  }

  async publicServiceImagePath(slug: string) {
    const { data, error } = await this.supabase.db.from("services").select("image_storage_path")
      .eq("slug", slug).eq("status", "published").maybeSingle()
    if (error) throw error
    return data?.image_storage_path ?? null
  }

  async servicePhoto(path: string) {
    const { data, error } = await this.supabase.db.storage.from("service-gallery").download(path)
    if (error) throw error
    return data
  }

  async saveService(input: any, id?: string, role = "admin") {
    const name = typeof input.name === "string" ? input.name.trim() : ""
    const slug = typeof input.slug === "string" ? input.slug.trim() : ""
    const description = typeof input.description === "string" ? input.description.trim() : ""
    if (!name || name.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100 || description.length > 4000)
      throw new BadRequestException("Revisa el nombre, slug y descripción del servicio.")
    if (!id) {
      const { data, error } = await this.supabase.db.from("services").insert({ name, slug, description }).select("id").single()
      if (error) throw error
      return { id: data.id }
    }
    const { data: current, error: readError } = await this.supabase.db.from("services").select("status").eq("id", id).maybeSingle()
    if (readError) throw readError
    if (!current || (role === "editor" && current.status !== "draft")) throw new BadRequestException("Solo se pueden editar borradores con este rol.")
    const { data, error } = await this.supabase.db.from("services").update({ name, slug, description }).eq("id", id).select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new BadRequestException("No se encontró el servicio.")
    return { id: data.id }
  }

  async changeServiceStatus(id: string, status: string) {
    if (!["published", "hidden"].includes(status)) throw new BadRequestException("Estado de servicio no válido.")
    if (status === "published") {
      const { data: service, error: readError } = await this.supabase.db.from("services").select("description,image_storage_path").eq("id", id).maybeSingle()
      if (readError) throw readError
      if (!service || !service.description.trim() || !service.image_storage_path) throw new BadRequestException("Agrega una descripción y una imagen aprobadas antes de publicar el servicio.")
    }
    const { data, error } = await this.supabase.db.from("services").update({ status }).eq("id", id).select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new BadRequestException("No se encontró el servicio.")
    return { ok: true }
  }

  async listEventTypes() {
    const { data, error } = await this.supabase.db.from("event_types").select("id,name,slug,description,display_order")
      .eq("status", "published").order("display_order").order("name")
    if (error) throw error
    return data ?? []
  }

  async listAdminEventTypes() {
    const { data, error } = await this.supabase.db.from("event_types").select("id,name,slug,description,status,display_order,created_at,updated_at").order("display_order").order("name")
    if (error) throw error
    return data ?? []
  }

  async saveEventType(input: any, id?: string, role = "admin") {
    const name = typeof input.name === "string" ? input.name.trim() : ""
    const slug = typeof input.slug === "string" ? input.slug.trim() : ""
    const description = typeof input.description === "string" ? input.description.trim() : ""
    const displayOrder = input.displayOrder === "" || input.displayOrder == null ? 0 : Number(input.displayOrder)
    if (!name || name.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100 || description.length > 2000 || !Number.isInteger(displayOrder) || displayOrder < 0 || displayOrder > 10000)
      throw new BadRequestException("Revisa el nombre, slug, descripción y orden de la tipología.")
    const payload = { name, slug, description, display_order: displayOrder }
    if (!id) {
      const { data, error } = await this.supabase.db.from("event_types").insert(payload).select("id").single()
      if (error) throw error
      return { id: data.id }
    }
    const { data: current, error: readError } = await this.supabase.db.from("event_types").select("status").eq("id", id).maybeSingle()
    if (readError) throw readError
    if (!current || (role === "editor" && current.status !== "draft")) throw new BadRequestException("Solo se pueden editar tipologías en borrador con este rol.")
    const { data, error } = await this.supabase.db.from("event_types").update(payload).eq("id", id).select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new BadRequestException("No se encontró la tipología.")
    return { id: data.id }
  }

  async changeEventTypeStatus(id: string, status: string) {
    if (!/^[0-9a-f-]{36}$/i.test(id) || !["published", "hidden"].includes(status)) throw new BadRequestException("Estado de tipología no válido.")
    const { data, error } = await this.supabase.db.from("event_types").update({ status }).eq("id", id).select("id").maybeSingle()
    if (error) throw error
    if (!data) throw new BadRequestException("No se encontró la tipología.")
    return { ok: true }
  }

  async publicSpaceImagePath(slug: string, imageId: string) {
    const { data, error } = await this.supabase.db.from("space_images").select("storage_path,spaces!inner(slug,status)")
      .eq("id", imageId).eq("spaces.slug", slug).eq("spaces.status", "published").maybeSingle()
    if (error) throw error
    return data?.storage_path ?? null
  }

  async spacePhoto(path: string) {
    const { data, error } = await this.supabase.db.storage.from("space-gallery").download(path)
    if (error) throw error
    return data
  }
}
