import { Module } from "@nestjs/common"
import { ConfigModule } from "./config/config.module"
import { HealthController } from "./health/health.controller"
import { SupabaseModule } from "./supabase/supabase.module"
import { EventsModule } from "./events/events.module"
import { QuotationsModule } from "./quotations/quotations.module"
import { ReviewsModule } from "./reviews/reviews.module"
import { AdminModule } from "./auth/admin.module"
import { CatalogModule } from "./catalog/catalog.module"
import { VisitsModule } from "./visits/visits.module"
import { CalendarModule } from "./calendar/calendar.module"
import { AuditModule } from "./audit/audit.module"

@Module({ imports: [ConfigModule, SupabaseModule, AdminModule, CatalogModule, EventsModule, QuotationsModule, ReviewsModule, VisitsModule, CalendarModule, AuditModule], controllers: [HealthController] })
export class AppModule {}
