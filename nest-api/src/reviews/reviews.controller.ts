import { Body, Controller, Get, Post, Put, Query, Param, UseGuards,Req } from "@nestjs/common"
import { AdminGuard } from "../auth/admin.guard"
import { ReviewsService } from "./reviews.service"
import { AuditService } from "../audit/audit.service"

@Controller("reviews")
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService,private readonly audit:AuditService) {}
  @Post() create(@Body() body: unknown) { return this.reviews.create(body) }
  @Get() listApprovedPublic() { return this.reviews.listApprovedPublic() }
  @Get("admin") @UseGuards(AdminGuard) list(@Query("status") status = "pending") { return this.reviews.list(status) }
  @Put("admin/:id") @UseGuards(AdminGuard) async moderate(@Param("id") id: string, @Body() body: { status?: string; verificationStatus?: string; verificationNote?: string },@Req() req:any) { const result=await this.reviews.moderate(id, body); await this.audit.record(req.admin,body.status?`review.${body.status}`:"review.verify","review",id,{status:body.status??"",verified:body.verificationStatus==="verified"}); return result }
}
