import { Body, Controller, Get, Post, Put, Query, Param, UseGuards, Req } from "@nestjs/common"
import { AdminGuard } from "../auth/admin.guard"
import { QuotationsService } from "./quotations.service"
import { AuditService } from "../audit/audit.service"

@Controller("quotations")
export class QuotationsController {
  constructor(private readonly quotations: QuotationsService, private readonly audit:AuditService) {}
  @Post() create(@Body() body: unknown) { return this.quotations.create(body) }
  @Get("admin") @UseGuards(AdminGuard) list(@Query("page") page?: string, @Query("limit") limit?: string, @Query("status") status?: string) {
    return this.quotations.list(Number(page ?? 1), Number(limit ?? 20), status)
  }
  @Put("admin/:id") @UseGuards(AdminGuard) async update(@Param("id") id: string, @Body() body: any,@Req() req:any) {
    const result=await this.quotations.update(id, body.version, body.status, body.notes ?? "")
    await this.audit.record(req.admin,`quotation.${body.status}`,"quotation",id,{status:body.status})
    return result
  }
}
