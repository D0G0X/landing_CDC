import { Body, Controller, Get, Param, Post, Put, UseGuards, UseInterceptors, UploadedFile, Req, BadRequestException, Res, NotFoundException, Query } from "@nestjs/common"
import { FileInterceptor } from "@nestjs/platform-express"
import type { Response } from "express"
import { AdminGuard, AdminRoles } from "../auth/admin.guard"
import { EventsService } from "./events.service"
import { AuditService } from "../audit/audit.service"

type UploadedPhoto = { mimetype: string; size: number; originalname: string; buffer: Buffer }

@Controller("events")
export class EventsController {
  constructor(private readonly events: EventsService,private readonly audit:AuditService) {}

  @Get() listPublished() { return this.events.listPublished() }
  @Get("slug/:slug") async findPublished(@Param("slug") slug: string) {
    const event = await this.events.findPublished(slug)
    if (!event) throw new BadRequestException("Evento no disponible.")
    return event
  }
  @Get(":slug/images/:imageId") async getPublicImage(@Param("slug") slug: string, @Param("imageId") imageId: string, @Res() res: Response) {
    const path = await this.events.publicImagePath(slug, imageId)
    if (!path) throw new NotFoundException()
    const blob = await this.events.photo(path)
    res.setHeader("Content-Type", blob.type || "application/octet-stream")
    res.setHeader("Cache-Control", "public, max-age=3600")
    res.send(Buffer.from(await blob.arrayBuffer()))
  }
  @Get("admin/list") @UseGuards(AdminGuard) listAdmin() { return this.events.listAdmin() }
  @Post("admin") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") async create(@Body() body: unknown,@Req() req:any) { const result=await this.events.createDraft(body); await this.audit.record(req.admin,"event.create","event",result.id); return result }
  @Put("admin/:id") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") async update(@Param("id") id: string, @Body() body: unknown, @Req() req: any) {
    const result=await this.events.update(id, body, req.admin.role); await this.audit.record(req.admin,"event.update","event",id); return result
  }
  @Post("admin/:id/publication") @UseGuards(AdminGuard) @AdminRoles("admin") async publish(@Param("id") id: string, @Body("status") status: string,@Req() req:any) {
    const result=await this.events.changeStatus(id, status); await this.audit.record(req.admin,`event.${status}`,"event",id); return result
  }
  @Put("admin/:id/confirmation") @UseGuards(AdminGuard) @AdminRoles("admin") async confirm(@Param("id") id: string, @Body("isConfirmed") isConfirmed: boolean,@Req() req:any) {
    const result=await this.events.setConfirmation(id, isConfirmed); await this.audit.record(req.admin,isConfirmed?"event.confirm":"event.unconfirm","event",id); return result
  }
  @Post("admin/:id/images") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 12 * 1024 * 1024 } }))
  async upload(@Param("id") id: string, @UploadedFile() file: UploadedPhoto, @Body("altText") altText: string, @Req() req: any) {
    const result=await this.events.upload(id, file, altText ?? "", req.admin.role); await this.audit.record(req.admin,"event.image.upload","event",id); return result
  }
  @Post("admin/:id/gallery") @UseGuards(AdminGuard) @AdminRoles("admin", "editor")
  async changeGallery(@Param("id") id: string, @Body() change: any, @Req() req: any) { const result=await this.events.changeGallery(id, req.admin.role, change); await this.audit.record(req.admin,`event.gallery.${change.operation}`,"event",id); return result }
  @Post("admin/storage") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 12 * 1024 * 1024 } }))
  uploadStorage(@UploadedFile() file: UploadedPhoto, @Body("path") path: string) {
    if (!file || file.mimetype !== "image/webp") throw new BadRequestException("La imagen debe estar optimizada en formato WebP.")
    return this.events.uploadStorage(path, file.buffer)
  }
  @Post("admin/storage/remove") @UseGuards(AdminGuard) @AdminRoles("admin", "editor") removeStorage(@Body("paths") paths: string[]) { return this.events.removeStorage(paths) }
  @Get("admin/storage/download") @UseGuards(AdminGuard) async downloadStorage(@Query("path") path: string, @Res() res: Response) {
    if (!path) throw new BadRequestException("Falta la ruta de la imagen.")
    const blob = await this.events.photo(path)
    res.setHeader("Content-Type", blob.type || "image/webp")
    res.setHeader("Cache-Control", "private, no-store")
    res.send(Buffer.from(await blob.arrayBuffer()))
  }
  @Get("admin/:id/images/:imageId") @UseGuards(AdminGuard)
  async getAdminImage(@Param("id") id: string, @Param("imageId") imageId: string, @Res() res: Response) {
    const path = await this.events.imagePath(id, imageId)
    if (!path) throw new NotFoundException()
    const blob = await this.events.photo(path)
    res.setHeader("Content-Type", blob.type || "application/octet-stream")
    res.setHeader("Cache-Control", "private, no-store")
    res.send(Buffer.from(await blob.arrayBuffer()))
  }
}
