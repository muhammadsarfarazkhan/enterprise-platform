import { Body, Controller, Get, Param, Patch, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { JobStatus } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JobsService } from './jobs.service';

@ApiTags('Jobs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@RequirePermissions('jobs:manage_assigned')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Get('assigned')
  assigned(@CurrentUser() user: any) {
    return this.jobs.findAssigned(user.tenantId, user.id);
  }

  @Patch(':id/status')
  status(@CurrentUser() user: any, @Param('id') id: string, @Body() body: { status: JobStatus; notes?: string; partsUsed?: unknown; checklist?: unknown; signatureUrl?: string }) {
    return this.jobs.updateStatus(user.tenantId, id, body);
  }

  @Post(':id/attachments')
  attachment(@CurrentUser() user: any, @Param('id') id: string, @Body() body: { url: string; type: string }) {
    return this.jobs.addExternalAttachment(user.tenantId, id, body.url, body.type);
  }

  @Post(':id/upload')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  upload(@CurrentUser() user: any, @Param('id') id: string, @UploadedFile() file: Express.Multer.File, @Body('type') type?: string) {
    return this.jobs.uploadAttachment(user.tenantId, id, file, type);
  }
}
