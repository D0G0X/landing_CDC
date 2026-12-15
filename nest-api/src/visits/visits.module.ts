import { Module } from "@nestjs/common"
import { AdminGuard } from "../auth/admin.guard"
import { VisitsController } from "./visits.controller"
import { VisitsService } from "./visits.service"
import { AuditModule } from "../audit/audit.module"

@Module({ imports: [AuditModule], controllers: [VisitsController], providers: [VisitsService, AdminGuard] })
export class VisitsModule {}
