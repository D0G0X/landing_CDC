"use server"
import { revalidatePath } from "next/cache"
import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminAction } from "@/lib/admin-guard"

export async function addAdminUser(data:FormData){
  await requireAdminAction(["admin"])
  const input={clerkUserId:String(data.get("clerkUserId")??"").trim(),fullName:String(data.get("fullName")??"").trim(),email:String(data.get("email")??"").trim(),role:String(data.get("role")??"editor")}
  try{await nestJson("admin/users",{method:"POST",body:JSON.stringify(input)},true);revalidatePath("/admin/usuarios");return{ok:true,message:"Cuenta administrativa autorizada."}}
  catch(error){return{ok:false,message:error instanceof Error?error.message:"No se pudo registrar la cuenta."}}
}

export async function updateAdminUser(data:FormData){
  await requireAdminAction(["admin"])
  const id=String(data.get("id")??"");const role=String(data.get("role")??"");const active=data.get("active")==="true"
  try{await nestJson(`admin/users/${encodeURIComponent(id)}`,{method:"PUT",body:JSON.stringify({role,active})},true);revalidatePath("/admin/usuarios");return{ok:true,message:"Permisos actualizados."}}
  catch(error){return{ok:false,message:error instanceof Error?error.message:"No se pudieron actualizar los permisos."}}
}
