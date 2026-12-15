"use client"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { allowedPhotoTypes, maxPhotoBytes } from "@/domain/entities/event-photo"
import { changeSpaceImage } from "./actions"

type Photo = { id:string; alt_text:string; is_cover:boolean; display_order:number }
export function SpaceGalleryEditor({ spaceId, images, editable }: { spaceId:string; images:Photo[]; editable:boolean }) {
  const router = useRouter(); const [pending,start] = useTransition(); const [notice,setNotice] = useState("")
  async function upload(formData: FormData) {
    setNotice("")
    start(async () => {
      try {
        const response = await fetch(`/api/admin/espacios/${spaceId}/imagenes`, { method:"POST", headers:{"X-Space-Upload":"1"}, body:formData })
        const payload = await response.json().catch(()=>null)
        if(!response.ok) throw new Error(payload?.error ?? "No se pudo subir la imagen.")
        setNotice("Imagen guardada."); router.refresh()
      } catch(error) { setNotice(error instanceof Error ? error.message : "No se pudo subir la imagen.") }
    })
  }
  return <section className="event-admin-gallery"><h3>Galería del espacio</h3>
    {editable && <form action={upload} className="space-image-upload"><label>Imagen JPEG, PNG o WebP (hasta 4 MiB)<input required type="file" name="photo" accept={allowedPhotoTypes.join(",")} disabled={pending}/></label><label>Texto alternativo<input required name="altText" maxLength={300} disabled={pending}/></label><button className="btn" disabled={pending}>{pending?"Subiendo…":"Subir imagen"}</button></form>}
    {notice && <p role="status">{notice}</p>}
    {!images.length ? <p className="empty">Todavía no hay imágenes para este espacio.</p> : <ol className="event-admin-photos">{images.map((photo,index)=><li key={photo.id}><Image src={`/api/admin/espacios/${spaceId}/imagenes/${photo.id}`} alt={photo.alt_text} width={320} height={200} unoptimized/><div className="event-photo-info"><p>{photo.alt_text}</p>{photo.is_cover&&<span className="event-status">Portada</span>}{editable&&<div className="event-photo-buttons">{!photo.is_cover&&<button type="button" disabled={pending} onClick={async()=>{const result=await changeSpaceImage(spaceId,photo.id,"cover");setNotice(result.message);router.refresh()}}>Elegir como portada</button>}<button type="button" disabled={pending} onClick={async()=>{if(!window.confirm("¿Quitar esta imagen del espacio?"))return;const result=await changeSpaceImage(spaceId,photo.id,"remove");setNotice(result.message);router.refresh()}}>Quitar imagen</button></div>}</div></li>)}</ol>}
  </section>
}
