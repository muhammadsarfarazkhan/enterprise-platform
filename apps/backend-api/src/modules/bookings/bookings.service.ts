import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService, private readonly notifications: NotificationsService) {}

  findAll(tenantId: string, page = 1, limit = 25) {
    return this.prisma.booking.findMany({
      where: { tenantId },
      include: { customer: { include: { user: true } }, dealer: true, technician: { include: { user: true } }, job: true, events: { orderBy: { createdAt: 'desc' }, take: 5 } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { scheduledDate: 'asc' },
    });
  }

  async create(tenantId: string, dto: CreateBookingDto, actorUserId?: string) {
    if (dto.technicianId) await this.ensureTechnicianAvailable(tenantId, dto.technicianId, new Date(dto.scheduledDate));
    const booking = await this.prisma.booking.create({
      data: { tenantId, ...dto, scheduledDate: new Date(dto.scheduledDate), status: dto.technicianId ? BookingStatus.ASSIGNED : BookingStatus.REQUESTED },
    });
    await this.event(tenantId, booking.id, 'BOOKING_CREATED', actorUserId, dto.notes);
    if (dto.technicianId) {
      await this.prisma.job.create({ data: { tenantId, bookingId: booking.id, technicianId: dto.technicianId, status: 'ASSIGNED' } });
      await this.event(tenantId, booking.id, 'TECHNICIAN_ASSIGNED', actorUserId, dto.technicianId);
      await this.notifications.emitToTechnician(dto.technicianId, 'New job assigned', { bookingId: booking.id });
    }
    return booking;
  }

  async assignTechnician(tenantId: string, bookingId: string, technicianId: string, actorUserId?: string) {
    const booking = await this.prisma.booking.findFirst({ where: { id: bookingId, tenantId } });
    if (!booking) throw new NotFoundException('Booking not found');
    await this.ensureTechnicianAvailable(tenantId, technicianId, booking.scheduledDate);
    await this.prisma.booking.update({ where: { id: bookingId }, data: { technicianId, status: BookingStatus.ASSIGNED } });
    await this.event(tenantId, bookingId, 'TECHNICIAN_ASSIGNED', actorUserId, technicianId);
    await this.notifications.emitToTechnician(technicianId, 'New job assigned', { bookingId });
    return this.prisma.job.upsert({ where: { bookingId }, update: { technicianId, status: 'ASSIGNED' }, create: { tenantId, bookingId, technicianId, status: 'ASSIGNED' } });
  }

  async reschedule(tenantId: string, bookingId: string, scheduledDate: Date, actorUserId?: string) {
    const booking = await this.prisma.booking.findFirst({ where: { id: bookingId, tenantId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.technicianId) await this.ensureTechnicianAvailable(tenantId, booking.technicianId, scheduledDate);
    const updated = await this.prisma.booking.update({ where: { id: bookingId }, data: { scheduledDate, status: BookingStatus.RESCHEDULED } });
    await this.event(tenantId, bookingId, 'BOOKING_RESCHEDULED', actorUserId, scheduledDate.toISOString());
    return updated;
  }

  async cancel(tenantId: string, bookingId: string, reason?: string, actorUserId?: string) {
    const booking = await this.prisma.booking.findFirst({ where: { id: bookingId, tenantId } });
    if (!booking) throw new NotFoundException('Booking not found');
    await this.prisma.job.updateMany({ where: { bookingId, tenantId, status: { not: 'COMPLETED' } }, data: { status: 'CANCELLED' } });
    const updated = await this.prisma.booking.update({ where: { id: bookingId }, data: { status: BookingStatus.CANCELLED, notes: reason ?? booking.notes } });
    await this.event(tenantId, bookingId, 'BOOKING_CANCELLED', actorUserId, reason);
    return updated;
  }

  async availableTechnicians(tenantId: string, scheduledDate: Date) {
    const technicians = await this.prisma.technician.findMany({ where: { tenantId, availability: 'AVAILABLE' }, include: { user: true } });
    const available = [] as typeof technicians;
    for (const technician of technicians) {
      const conflict = await this.hasConflict(tenantId, technician.id, scheduledDate);
      if (!conflict) available.push(technician);
    }
    return available;
  }

  private async event(tenantId: string, bookingId: string, type: string, actorUserId?: string, notes?: string) {
    return this.prisma.bookingEvent.create({ data: { tenantId, bookingId, actorUserId, type, notes } });
  }

  private async hasConflict(tenantId: string, technicianId: string, scheduledDate: Date) {
    const start = new Date(scheduledDate.getTime() - 60 * 60 * 1000);
    const end = new Date(scheduledDate.getTime() + 60 * 60 * 1000);
    return this.prisma.booking.findFirst({ where: { tenantId, technicianId, scheduledDate: { gte: start, lte: end }, status: { notIn: ['CANCELLED', 'COMPLETED'] } } });
  }

  private async ensureTechnicianAvailable(tenantId: string, technicianId: string, scheduledDate: Date) {
    const conflict = await this.hasConflict(tenantId, technicianId, scheduledDate);
    if (conflict) throw new BadRequestException('Technician is not available for this slot');
  }
}
