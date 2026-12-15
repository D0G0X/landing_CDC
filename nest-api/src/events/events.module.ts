import { Module } from "@nestjs/common"
import { EventsController } from "./events.controller"
import { EventsService } from "./events.service"
import { AdminGuard } from "../auth/admin.guard"
import { AuditModule } from "../audit/audit.module"

@Module({ imports: [AuditModule], controllers: [EventsController], providers: [EventsService, AdminGuard] })
export class EventsModule {}
