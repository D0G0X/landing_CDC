import { Controller, Get, Query, Req, UseGuards } from "@nestjs/common"
import { AdminGuard } from "../auth/admin.guard"
import { AuditService } from "./audit.service"

@Controller("admin/operations")
@UseGuards(AdminGuard)
export class AuditController {
  constructor(private readonly audit: AuditService) {}
  @Get("overview") overview() { return this.audit.overview() }
  @Get("audit") list(@Query("page") page?: string, @Query("limit") limit?: string) {
    return this.audit.list(Number(page ?? 1), Number(limit ?? 30))
  }
}
