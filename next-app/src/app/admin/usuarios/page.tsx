import { nestJson } from "@/infrastructure/api/nest-api-client"
import { requireAdminPage } from "@/lib/admin-guard"
import { RequestForm } from "../../cotizaciones/request-form"
import { addAdminUser, updateAdminUser } from "./actions"

export const dynamic="force-dynamic"
type AdminUser={id:string;clerk_user_id:string;full_name:string;email:string;role:"admin"|"editor";active:boolean;created_at:string}

export default async function AdminUsersPage(){
  const current=await requireAdminPage();let users:AdminUser[]|null=null
  if(current.role==="admin")try{users=await nestJson("admin/users",{},true)}catch{/* API no disponible */}
  if(current.role!=="admin")return <section className="section"><h1>Acceso restringido</h1><p>Solo una cuenta administradora puede cambiar permisos.</p></section>
  return <section className="section"><p className="eyebrow eyebrow-dash">Seguridad</p><h1 className="admin-heading">Usuarios <em>administrativos.</em></h1>
    <p className="lead">Este formulario autoriza una cuenta que ya existe en Clerk. No crea usuarios ni cambia contraseñas.</p>
    <details className="admin-card" open><summary>Autorizar cuenta existente de Clerk</summary><RequestForm action={addAdminUser} label="Autorizar usuario">
      <label>ID del usuario Clerk<input name="clerkUserId" required maxLength={160} placeholder="user_…"/></label><label>Nombre completo<input name="fullName" required maxLength={160}/></label><label>Correo institucional<input name="email" type="email" required maxLength={254}/></label><label>Rol<select name="role" defaultValue="editor"><option value="editor">Editor</option><option value="admin">Administrador</option></select></label>
    </RequestForm></details>
    {users===null?<p className="empty">No se pudo cargar la lista de permisos.</p>:users.map(user=><details className="admin-card" key={user.id}><summary>{user.full_name} · {user.role} · {user.active?"Activo":"Desactivado"}</summary>
      <p>{user.email} · Clerk: <code>{user.clerk_user_id}</code></p><RequestForm action={updateAdminUser} label="Guardar permisos">
        <input type="hidden" name="id" value={user.id}/><label>Rol<select name="role" defaultValue={user.role}><option value="editor">Editor</option><option value="admin">Administrador</option></select></label><label>Acceso<select name="active" defaultValue={String(user.active)}><option value="true">Activo</option><option value="false">Desactivado</option></select></label>
      </RequestForm>
    </details>)}
  </section>
}
