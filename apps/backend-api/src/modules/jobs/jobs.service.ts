import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { WarrantiesService } from '../warranties/warranties.service';
import { NotificationsService } from '../notifications/notifications.service';
import { StorageService } from '../../common/storage/storage.service';

@Injectable()
export class JobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly warranties: WarrantiesService,
    private readonly notifications: NotificationsService,
    private readonly storage: StorageService,
  ) {}

  findAssigned(tenantId: string, technicianUserId: string) {
    return this.prisma.job.findMany({
      where: { tenantId, technician: { userId: technicianUserId } },
      include: { booking: { include: { customer: { include: { user: true } } } }, attachments: true, warranty: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(tenantId: string, jobId: string, data: { status: JobStatus; notes?: string; partsUsed?: unknown; checklist?: unknown; signatureUrl?: string }) {
    const job = await this.prisma.job.findFirst({ where: { id: jobId, tenantId }, include: { booking: true, attachments: true } });
    if (!job) throw new NotFoundException('Job not found');

    if (data.status === JobStatus.COMPLETED && job.attachments.length === 0) {
      throw new BadRequestException('At least one job attachment is required before completion');
    }

    const update: any = { status: data.status };
    if (data.notes !== undefined) update.notes = data.notes;
    if (data.partsUsed !== undefined) update.partsUsed = data.partsUsed;
    if (data.checklist !== undefined) update.checklist = data.checklist;
    if (data.signatureUrl !== undefined) update.signatureUrl = data.signatureUrl;
    if (data.status === JobStatus.ACCEPTED) await this.prisma.booking.update({ where: { id: job.bookingId }, data: { status: 'ASSIGNED' } });
    if (data.status === JobStatus.ON_THE_WAY || data.status === JobStatus.ARRIVED || data.status === JobStatus.STARTED) await this.prisma.booking.update({ where: { id: job.bookingId }, data: { status: 'IN_PROGRESS' } });
    if (data.status === JobStatus.STARTED && !job.startedAt) update.startedAt = new Date();
    if (data.status === JobStatus.COMPLETED && !job.completedAt) update.completedAt = new Date();

    const updated = await this.prisma.job.update({ where: { id: jobId }, data: update });
    await this.prisma.bookingEvent.create({ data: { tenantId, bookingId: job.bookingId, type: 'JOB_STATUS_UPDATED', notes: data.status } });
    if (data.status === JobStatus.COMPLETED) {
      await this.prisma.booking.update({ where: { id: job.bookingId }, data: { status: 'COMPLETED' } });
      const warranty = await this.warranties.createForCompletedJob(tenantId, jobId);
      await this.notifications.emitToCustomer(job.booking.customerId, 'Job completed and warranty created', { jobId, warrantyId: warranty.id });
      await this.notifications.create(tenantId, { title: 'Warranty created', body: `Warranty ${warranty.warrantyNumber} has been generated.`, metadata: { jobId, warrantyId: warranty.id } });
    }
    return updated;
  }

  async uploadAttachment(tenantId: string, jobId: string, file: Express.Multer.File, type = 'job-photo') {
    const job = await this.prisma.job.findFirst({ where: { id: jobId, tenantId } });
    if (!job) throw new NotFoundException('Job not found');
    const stored = await this.storage.saveBuffer(`tenants/${tenantId}/jobs/${jobId}`, file);
    await this.prisma.fileAsset.create({
      data: { tenantId, key: stored.key, url: stored.url, bucket: stored.bucket, contentType: stored.contentType, byteSize: stored.byteSize, scope: 'job-attachment' },
    });
    return this.prisma.jobAttachment.create({ data: { jobId, url: stored.url, type, contentType: stored.contentType, storageKey: stored.key } });
  }

  async addExternalAttachment(tenantId: string, jobId: string, url: string, type: string) {
    const job = await this.prisma.job.findFirst({ where: { id: jobId, tenantId } });
    if (!job) throw new NotFoundException('Job not found');
    return this.prisma.jobAttachment.create({ data: { jobId, url, type } });
  }
}
