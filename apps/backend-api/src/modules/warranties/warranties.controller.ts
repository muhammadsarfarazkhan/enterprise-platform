import { Body, Controller, Get, Param, Patch, Post, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { WarrantyClaimStatus } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WarrantiesService } from './warranties.service';
import { WarrantyCertificateService } from './warranty-certificate.service';

@ApiTags('Warranties')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@RequirePermissions('warranties:view')
@Controller('warranties')
export class WarrantiesController {
  constructor(private readonly warranties: WarrantiesService, private readonly certificates: WarrantyCertificateService) {}

  @Get()
  findAll(@CurrentUser() user: any) { return this.warranties.findAll(user.tenantId); }

  @Get('claims')
  claims(@CurrentUser() user: any) { return this.warranties.claims(user.tenantId); }

  @Post(':id/claims')
  createClaim(@CurrentUser() user: any, @Param('id') id: string, @Body('issueDescription') issueDescription: string) { return this.warranties.createClaim(user.tenantId, id, issueDescription); }

  @Patch('claims/:claimId')
  @RequirePermissions('warranties:manage')
  updateClaim(@CurrentUser() user: any, @Param('claimId') claimId: string, @Body() body: { status?: WarrantyClaimStatus; resolution?: string }) { return this.warranties.updateClaim(user.tenantId, claimId, body); }

  @Get(':jobId/certificate')
  async certificate(@CurrentUser() user: any, @Param('jobId') jobId: string, @Res() res: Response) {
    const pdf = await this.certificates.generatePdfBuffer(user.tenantId, jobId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="warranty-${jobId}.pdf"`);
    res.send(pdf);
  }
}
