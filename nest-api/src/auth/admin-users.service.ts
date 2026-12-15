import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common"
import { SupabaseService } from "../supabase/supabase.service"

@Injectable()
export class AdminUsersService {
  constructor(private readonly supabase: SupabaseService) {}
  async list() {
    const { data, error } = await this.supabase.db.from("admin_users").select("id,clerk_user_id,full_name,email,role,active,created_at").order("created_at")
    if (error) throw error
    return data ?? []
  }
  async add(input: any) {
    const clerkUserId=typeof input.clerkUserId==="string"?input.clerkUserId.trim():""
    const fullName=typeof input.fullName==="string"?input.fullName.trim():""
    const email=typeof input.email==="string"?input.email.trim().toLowerCase():""
    const role=input.role
    if(!clerkUserId||clerkUserId.length>160||!fullName||fullName.length>160||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||!["admin","editor"].includes(role)) throw new BadRequestException("Revisa el ID de Clerk, nombre, correo y rol.")
    const {data,error}=await this.supabase.db.from("admin_users").insert({clerk_user_id:clerkUserId,full_name:fullName,email,role,active:true}).select("id").single()
    if(error) throw new BadRequestException("No se pudo agregar la cuenta. Verifica que el ID Clerk no esté registrado.")
    return {id:data.id}
  }
  async update(id:string,input:any,currentClerkId:string) {
    if(!/^[0-9a-f-]{36}$/i.test(id)||!["admin","editor"].includes(input.role)||typeof input.active!=="boolean") throw new BadRequestException("Cambio de usuario no válido.")
    const {data:user,error:readError}=await this.supabase.db.from("admin_users").select("id,clerk_user_id,role,active").eq("id",id).maybeSingle()
    if(readError) throw readError
    if(!user) throw new NotFoundException("No se encontró la cuenta.")
    if(user.clerk_user_id===currentClerkId&&(!input.active||input.role!=="admin")) throw new BadRequestException("No puedes desactivar o cambiar el rol de tu propia cuenta.")
    if(user.active&&user.role==="admin"&&(!input.active||input.role!=="admin")) {
      const {count,error}=await this.supabase.db.from("admin_users").select("id",{count:"exact",head:true}).eq("role","admin").eq("active",true)
      if(error) throw error
      if((count??0)<2) throw new BadRequestException("Debe quedar al menos un administrador activo.")
    }
    const {error}=await this.supabase.db.from("admin_users").update({role:input.role,active:input.active}).eq("id",id)
    if(error) throw error
    return {ok:true}
  }
}
