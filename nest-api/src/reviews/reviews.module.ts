import { Module } from "@nestjs/common"
import { AdminGuard } from "../auth/admin.guard"
import { ReviewsController } from "./reviews.controller"
import { ReviewsService } from "./reviews.service"
import { AuditModule } from "../audit/audit.module"

@Module({ imports: [AuditModule], controllers: [ReviewsController], providers: [ReviewsService, AdminGuard] })
export class ReviewsModule {}
