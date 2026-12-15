import "server-only"
import type { FileStorageProvider, UploadImageInput } from "@/domain/repositories/file-storage-provider"
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/infrastructure/database/supabase/client"

const BUCKET = "event-gallery"

export class SupabaseStorageProvider implements FileStorageProvider {
  async upload(input: UploadImageInput): Promise<void> {
    const { error } = await createSupabaseAdminClient().storage.from(BUCKET)
      .upload(input.path, input.bytes, { contentType: input.contentType, upsert: false })
    if (error) throw new Error(`No se pudo subir la imagen: ${error.message}`)
  }

  async remove(paths: string[]): Promise<void> {
    if (!paths.length) return
    const { error } = await createSupabaseAdminClient().storage.from(BUCKET).remove(paths)
    if (error) throw new Error(`No se pudieron eliminar las imágenes: ${error.message}`)
  }

  getPublicUrl(path: string): string {
    return createSupabaseServerClient().storage.from(BUCKET).getPublicUrl(path).data.publicUrl
  }
}
