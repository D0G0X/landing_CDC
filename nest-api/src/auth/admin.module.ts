import { Module } from "@nestjs/common"
import { AdminGuard } from "./admin.guard"
import { AdminController } from "./admin.controller"
import { AdminUsersService } from "./admin-users.service"
import { AuditModule } from "../audit/audit.module"

@Module({ imports: [AuditModule], controllers: [AdminController], providers: [AdminGuard, AdminUsersService] })
export class AdminModule {}
