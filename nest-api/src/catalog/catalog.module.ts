import { Module } from "@nestjs/common"
import { CatalogController } from "./catalog.controller"
import { CatalogService } from "./catalog.service"
import { AdminGuard } from "../auth/admin.guard"
import { AuditModule } from "../audit/audit.module"

@Module({ imports: [AuditModule], controllers: [CatalogController], providers: [CatalogService, AdminGuard] })
export class CatalogModule {}
