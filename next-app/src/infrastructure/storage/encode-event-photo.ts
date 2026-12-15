import "server-only"
import sharp from "sharp"
import { EventInputError } from "@/application/events/manage-events"
import { allowedPhotoTypes, maxPhotoBytes } from "@/domain/entities/event-photo"

export async function encodeEventPhoto(file: File): Promise<Uint8Array> {
  if (!file.size || file.size > maxPhotoBytes || !allowedPhotoTypes.includes(file.type)) {
    throw new EventInputError("Selecciona una imagen JPEG, PNG o WebP de hasta 4 MiB.")
  }

  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 })
    const { format } = await image.metadata()
    if (format !== "jpeg" && format !== "png" && format !== "webp") {
      throw new EventInputError("Selecciona una imagen JPEG, PNG o WebP válida.")
    }
    return await image.rotate().resize({
      width: 1600, height: 1600, fit: "inside", withoutEnlargement: true,
    }).webp({ quality: 82 }).toBuffer()
  } catch (error) {
    if (error instanceof EventInputError) throw error
    throw new EventInputError("No se pudo leer la imagen. Comprueba el formato y sus dimensiones.")
  }
}
