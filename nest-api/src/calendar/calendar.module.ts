import { Module } from "@nestjs/common"
import { AdminGuard } from "../auth/admin.guard"
import { CalendarController } from "./calendar.controller"
import { CalendarService } from "./calendar.service"
import { AuditModule } from "../audit/audit.module"

@Module({ imports: [AuditModule], controllers: [CalendarController], providers: [CalendarService, AdminGuard] })
export class CalendarModule {}
