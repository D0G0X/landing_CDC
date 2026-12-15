"use client"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { allowedPhotoTypes } from "@/domain/entities/event-photo"

export function ServiceImageEditor({id,name,hasImage}:{id:string;name:string;hasImage:boolean}) {
  const router=useRouter(); const [pending,start]=useTransition(); const [notice,setNotice]=useState("")
  async function upload(formData:FormData) {
    setNotice("")
    start(async()=>{
      try {
        const response=await fetch(`/api/admin/servicios/${id}/imagen`,{method:"POST",headers:{"X-Service-Upload":"1"},body:formData})
        const payload=await response.json().catch(()=>null)
        if(!response.ok) throw new Error(payload?.error??"No se pudo subir la imagen.")
        setNotice("Imagen WebP guardada."); router.refresh()
      } catch(error) { setNotice(error instanceof Error?error.message:"No se pudo subir la imagen.") }
    })
  }
  async function remove() {
    if(!window.confirm("¿Quitar la imagen del servicio?")) return
    start(async()=>{
      try { const response=await fetch(`/api/admin/servicios/${id}/imagen`,{method:"DELETE"}); const payload=await response.json().catch(()=>null); if(!response.ok)throw new Error(payload?.error??"No se pudo quitar la imagen."); setNotice("Imagen quitada."); router.refresh() }
      catch(error){setNotice(error instanceof Error?error.message:"No se pudo quitar la imagen.")}
    })
  }
  return <section className="event-admin-gallery"><h3>Imagen representativa</h3>
    {hasImage&&<Image src={`/api/admin/servicios/${id}/imagen`} alt={`Imagen del servicio ${name}`} width={720} height={450} unoptimized/>}
    <form action={upload} className="space-image-upload"><label>Imagen JPEG, PNG o WebP (hasta 4 MiB)<input required type="file" name="photo" accept={allowedPhotoTypes.join(",")} disabled={pending}/></label><button className="btn" disabled={pending}>{pending?"Guardando…":hasImage?"Reemplazar imagen":"Subir imagen"}</button></form>
    {hasImage&&<button type="button" className="btn btn-secondary" disabled={pending} onClick={remove}>Quitar imagen</button>}
    {notice&&<p role="status">{notice}</p>}
  </section>
}
