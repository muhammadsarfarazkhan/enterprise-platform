import { Injectable, NotFoundException } from '@nestjs/common';
import { WarrantyClaimStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { addMonths, createWarrantyNumber } from '@enterprise/utils';

@Injectable()
export class WarrantiesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string) {
    return this.prisma.warranty.findMany({ where: { tenantId }, include: { customer: { include: { user: true } }, job: true, claims: true }, orderBy: { createdAt: 'desc' } });
  }

  async createForCompletedJob(tenantId: string, jobId: string) {
    const job = await this.prisma.job.findFirst({ where: { id: jobId, tenantId }, include: { booking: { include: { customer: true } }, tenant: true } });
    if (!job) throw new NotFoundException('Completed job not found');
    const startDate = new Date();
    return this.prisma.warranty.upsert({
      where: { jobId },
      update: {},
      create: {
        tenantId,
        customerId: job.booking.customerId,
        jobId,
        warrantyNumber: createWarrantyNumber(job.tenant.code, jobId),
        startDate,
        expiryDate: addMonths(startDate, 12),
        certificateUrl: `/api/v1/warranties/${jobId}/certificate`,
        status: 'ACTIVE',
      },
    });
  }

  async createClaim(tenantId: string, warrantyId: string, issueDescription: string) {
    const warranty = await this.prisma.warranty.findFirst({ where: { id: warrantyId, tenantId } });
    if (!warranty) throw new NotFoundException('Warranty not found');
    return this.prisma.warrantyClaim.create({ data: { tenantId, warrantyId, customerId: warranty.customerId, issueDescription } });
  }

  async updateClaim(tenantId: string, claimId: string, data: { status?: WarrantyClaimStatus; resolution?: string }) {
    const claim = await this.prisma.warrantyClaim.findFirst({ where: { id: claimId, tenantId } });
    if (!claim) throw new NotFoundException('Warranty claim not found');
    return this.prisma.warrantyClaim.update({ where: { id: claimId }, data });
  }

  claims(tenantId: string) {
    return this.prisma.warrantyClaim.findMany({ where: { tenantId }, include: { warranty: true, customer: { include: { user: true } } }, orderBy: { createdAt: 'desc' } });
  }
}
