import { Body, Controller, Delete, Get, Param, Post, Query, Req, UseGuards } from "@nestjs/common"
import { AdminGuard, AdminRoles } from "../auth/admin.guard"
import { CalendarService } from "./calendar.service"
import { AuditService } from "../audit/audit.service"

@Controller("calendar")
@UseGuards(AdminGuard)
export class CalendarController {
  constructor(private readonly calendar: CalendarService, private readonly audit:AuditService) {}
  @Get("admin") list(@Query("spaceId") spaceId?: string, @Query("from") from?: string, @Query("to") to?: string) { return this.calendar.list(spaceId, from, to) }
  @Post("admin") async create(@Body() body: unknown, @Req() req: any) { const result=await this.calendar.create(body, req.admin.clerk_user_id); await this.audit.record(req.admin,"calendar.entry.create","calendar_entry",result.id); return result }
  @Post("admin/from-quotation") @AdminRoles("admin") async confirmQuotation(@Body() body: any,@Req() req:any) { const result=await this.calendar.confirmQuotationReservation(body,req.admin.clerk_user_id); await this.audit.record(req.admin,"quotation.reservation.confirm","calendar_entry",result.id,{quotationId:body.quotationId,spaceId:body.spaceId}); return result }
  @Delete("admin/:id") async cancel(@Param("id") id: string,@Req() req:any) { const result=await this.calendar.cancel(id); await this.audit.record(req.admin,"calendar.entry.cancel","calendar_entry",id); return result }
}
