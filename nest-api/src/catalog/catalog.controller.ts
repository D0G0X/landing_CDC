import { Body, Controller, Delete, Get, Param, NotFoundException, Post, Put, Res, Req, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from "@nestjs/common"
import type { Response } from "express"
import { FileInterceptor } from "@nestjs/platform-express"
import { CatalogService } from "./catalog.service"
import { AdminGuard } from "../auth/admin.guard"
import { AdminRoles } from "../auth/admin.guard"
import { AuditService } from "../audit/audit.service"

type UploadedImage = { mimetype: string; size: number; buffer: Buffer }

@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService, private readonly audit: AuditService) {}
  @Get("spaces") listSpaces() { return this.catalog.listSpaces() }
  @Get("spaces/admin/list") @UseGuards(AdminGuard) listAdminSpaces() { return this.catalog.listAdminSpaces() }
  @Post("spaces/admin") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") async createSpace(@Body() body: unknown, @Req() req:any) { const result=await this.catalog.saveSpace(body); await this.audit.record(req.admin,"space.create","space",result.id); return result }
  @Put("spaces/admin/:id") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") async updateSpace(@Param("id") id: string, @Body() body: unknown, @Req() req: any) { const result=await this.catalog.saveSpace(body,id,req.admin.role); await this.audit.record(req.admin,"space.update","space",id); return result }
  @Post("spaces/admin/:id/publication") @UseGuards(AdminGuard) @AdminRoles("admin") async publishSpace(@Param("id") id: string, @Body("status") status: string,@Req() req:any) { const result=await this.catalog.changeSpaceStatus(id,status); await this.audit.record(req.admin,`space.${status}`,"space",id); return result }
  @Post("spaces/admin/:id/images") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 8 * 1024 * 1024 } }))
  uploadSpaceImage(@Param("id") id: string, @UploadedFile() file: UploadedImage, @Body("altText") altText: string, @Req() req: any) {
    return this.catalog.uploadSpaceImage(id, file, altText, req.admin.role)
  }
  @Post("spaces/admin/:id/images/:imageId/cover") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") setSpaceCover(@Param("id") id: string, @Param("imageId") imageId: string, @Req() req: any) { return this.catalog.setSpaceCover(id, imageId, req.admin.role) }
  @Delete("spaces/admin/:id/images/:imageId") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") removeSpaceImage(@Param("id") id: string, @Param("imageId") imageId: string, @Req() req: any) { return this.catalog.removeSpaceImage(id, imageId, req.admin.role) }
  @Get("spaces/admin/:id/images/:imageId") @UseGuards(AdminGuard) async getAdminSpaceImage(@Param("id") id: string, @Param("imageId") imageId: string, @Res() res: Response) {
    const path = await this.catalog.adminSpaceImagePath(id, imageId)
    if (!path) throw new NotFoundException()
    const blob = await this.catalog.spacePhoto(path)
    res.setHeader("Content-Type", blob.type || "application/octet-stream")
    res.setHeader("Cache-Control", "private, no-store")
    res.send(Buffer.from(await blob.arrayBuffer()))
  }
  @Get("spaces/slug/:slug") async findSpace(@Param("slug") slug: string) {
    const space = await this.catalog.findSpace(slug)
    if (!space) throw new NotFoundException("Espacio no disponible.")
    return space
  }
  @Get("services") listServices() { return this.catalog.listServices() }
  @Get("services/admin/list") @UseGuards(AdminGuard) listAdminServices() { return this.catalog.listAdminServices() }
  @Post("services/admin") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") async createService(@Body() body: unknown,@Req() req:any) { const result=await this.catalog.saveService(body); await this.audit.record(req.admin,"service.create","service",result.id); return result }
  @Put("services/admin/:id") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") async updateService(@Param("id") id: string, @Body() body: unknown, @Req() req: any) { const result=await this.catalog.saveService(body,id,req.admin.role); await this.audit.record(req.admin,"service.update","service",id); return result }
  @Post("services/admin/:id/publication") @UseGuards(AdminGuard) @AdminRoles("admin") async publishService(@Param("id") id: string, @Body("status") status: string,@Req() req:any) { const result=await this.catalog.changeServiceStatus(id,status); await this.audit.record(req.admin,`service.${status}`,"service",id); return result }
  @Post("services/admin/:id/image") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 8 * 1024 * 1024 } }))
  async uploadServiceImage(@Param("id") id: string, @UploadedFile() file: UploadedImage, @Req() req: any) {
    const result = await this.catalog.uploadServiceImage(id, file, req.admin.role)
    await this.audit.record(req.admin, "service.image.replace", "service", id)
    return result
  }
  @Delete("services/admin/:id/image") @UseGuards(AdminGuard) @AdminRoles("admin", "editor")
  async removeServiceImage(@Param("id") id: string, @Req() req: any) {
    const result = await this.catalog.removeServiceImage(id, req.admin.role)
    await this.audit.record(req.admin, "service.image.remove", "service", id)
    return result
  }
  @Get("services/admin/:id/image") @UseGuards(AdminGuard) async getAdminServiceImage(@Param("id") id: string, @Res() res: Response) {
    const path = await this.catalog.adminServiceImagePath(id)
    if (!path) throw new NotFoundException()
    const blob = await this.catalog.servicePhoto(path)
    res.setHeader("Content-Type", blob.type || "image/webp")
    res.setHeader("Cache-Control", "private, no-store")
    res.send(Buffer.from(await blob.arrayBuffer()))
  }
  @Get("services/slug/:slug/image") async getPublicServiceImage(@Param("slug") slug: string, @Res() res: Response) {
    const path = await this.catalog.publicServiceImagePath(slug)
    if (!path) throw new NotFoundException()
    const blob = await this.catalog.servicePhoto(path)
    res.setHeader("Content-Type", blob.type || "image/webp")
    res.setHeader("Cache-Control", "public, max-age=3600")
    res.send(Buffer.from(await blob.arrayBuffer()))
  }
  @Get("event-types") listEventTypes() { return this.catalog.listEventTypes() }
  @Get("event-types/admin/list") @UseGuards(AdminGuard) listAdminEventTypes() { return this.catalog.listAdminEventTypes() }
  @Post("event-types/admin") @UseGuards(AdminGuard) @AdminRoles("admin", "editor")
  async createEventType(@Body() body: unknown, @Req() req: any) {
    const result = await this.catalog.saveEventType(body)
    await this.audit.record(req.admin, "event_type.create", "event_type", result.id)
    return result
  }
  @Put("event-types/admin/:id") @UseGuards(AdminGuard) @AdminRoles("admin", "editor")
  async updateEventType(@Param("id") id: string, @Body() body: unknown, @Req() req: any) {
    const result = await this.catalog.saveEventType(body, id, req.admin.role)
    await this.audit.record(req.admin, "event_type.update", "event_type", id)
    return result
  }
  @Post("event-types/admin/:id/publication") @UseGuards(AdminGuard) @AdminRoles("admin")
  async publishEventType(@Param("id") id: string, @Body("status") status: string, @Req() req: any) {
    const result = await this.catalog.changeEventTypeStatus(id, status)
    await this.audit.record(req.admin, `event_type.${status}`, "event_type", id)
    return result
  }
  @Get("spaces/:slug/images/:imageId") async getSpaceImage(@Param("slug") slug: string, @Param("imageId") imageId: string, @Res() res: Response) {
    const path = await this.catalog.publicSpaceImagePath(slug, imageId)
    if (!path) throw new NotFoundException()
    const blob = await this.catalog.spacePhoto(path)
    res.setHeader("Content-Type", blob.type || "application/octet-stream")
    res.setHeader("Cache-Control", "public, max-age=3600")
    res.send(Buffer.from(await blob.arrayBuffer()))
  }
}
