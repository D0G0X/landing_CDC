import { Body, Controller, Get, Param, Post, Put, Req, UseGuards } from "@nestjs/common"
import { AdminGuard, AdminRoles } from "./admin.guard"
import { AdminUsersService } from "./admin-users.service"
import { AuditService } from "../audit/audit.service"

@Controller("admin")
export class AdminController {
  constructor(private readonly users: AdminUsersService,private readonly audit:AuditService) {}
  @Get("me") @UseGuards(AdminGuard) me(@Req() request: any) {
    const { id, clerk_user_id, full_name, email, role, active } = request.admin
    return { id, clerkUserId: clerk_user_id, fullName: full_name, email, role, active }
  }
  @Get("users") @UseGuards(AdminGuard) @AdminRoles("admin") listUsers() { return this.users.list() }
  @Post("users") @UseGuards(AdminGuard) @AdminRoles("admin") async addUser(@Body() body: unknown,@Req() request:any) { const result=await this.users.add(body); await this.audit.record(request.admin,"admin_user.add","admin_user",result.id); return result }
  @Put("users/:id") @UseGuards(AdminGuard) @AdminRoles("admin") async updateUser(@Param("id") id: string, @Body() body: any, @Req() request: any) { const result=await this.users.update(id, body, request.admin.clerk_user_id); await this.audit.record(request.admin,"admin_user.update","admin_user",id,{role:body.role,active:body.active}); return result }
}
