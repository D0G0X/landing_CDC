import { CanActivate, ExecutionContext, Injectable, SetMetadata, UnauthorizedException, ForbiddenException } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { verifyToken } from "@clerk/backend"
import { SupabaseService } from "../supabase/supabase.service"

export const ADMIN_ROLES = "admin_roles"
export const AdminRoles = (...roles: string[]) => SetMetadata(ADMIN_ROLES, roles)

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly supabase: SupabaseService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest()
    const bearer = request.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
    if (!bearer) throw new UnauthorizedException("Inicia sesión para continuar.")
    let userId: string
    try {
      const claims = await verifyToken(bearer, { secretKey: process.env.CLERK_SECRET_KEY })
      userId = claims.sub
    } catch { throw new UnauthorizedException("La sesión no es válida o expiró.") }
    const { data, error } = await this.supabase.db.from("admin_users")
      .select("id,clerk_user_id,full_name,email,role,active").eq("clerk_user_id", userId).eq("active", true).maybeSingle()
    if (error) throw new ForbiddenException("No se pudo verificar el acceso administrativo.")
    if (!data) throw new ForbiddenException("Tu cuenta no tiene acceso administrativo.")
    const roles = this.reflector.getAllAndOverride<string[]>(ADMIN_ROLES, [context.getHandler(), context.getClass()])
    if (roles?.length && !roles.includes(data.role)) throw new ForbiddenException("Tu rol no permite esta acción.")
    request.admin = data
    return true
  }
}
