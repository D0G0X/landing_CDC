import { Module } from "@nestjs/common"
import { AdminGuard } from "../auth/admin.guard"
import { AuditController } from "./audit.controller"
import { AuditService } from "./audit.service"

@Module({ controllers: [AuditController], providers: [AuditService, AdminGuard], exports: [AuditService] })
export class AuditModule {}
