import { Body, Controller, Get, Param, Post, Put, Query, UseGuards,Req } from "@nestjs/common"
import { AdminGuard } from "../auth/admin.guard"
import { VisitsService } from "./visits.service"
import { AuditService } from "../audit/audit.service"

@Controller("visits")
export class VisitsController {
  constructor(private readonly visits: VisitsService,private readonly audit:AuditService) {}
  @Post() create(@Body() body: unknown) { return this.visits.create(body) }
  @Get("admin") @UseGuards(AdminGuard) list(@Query("status") status?: string) { return this.visits.list(status) }
  @Put("admin/:id") @UseGuards(AdminGuard) async update(@Param("id") id: string, @Body() body: { version: string; status: string; adminNotes?: string },@Req() req:any) {
    const result=await this.visits.update(id, body.version, body.status, body.adminNotes ?? ""); await this.audit.record(req.admin,`visit.${body.status}`,"visit",id,{status:body.status}); return result
  }
}
