import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Get()
  @RequirePermissions('bookings:manage')
  findAll(@CurrentUser() user: any, @Query() query: PaginationDto) { return this.bookings.findAll(user.tenantId, query.page, query.limit); }

  @Post()
  @RequirePermissions('bookings:create')
  create(@CurrentUser() user: any, @Body() dto: CreateBookingDto) { return this.bookings.create(user.tenantId, dto, user.id); }

  @Get('availability')
  @RequirePermissions('bookings:create')
  available(@CurrentUser() user: any, @Query('scheduledDate') scheduledDate: string) { return this.bookings.availableTechnicians(user.tenantId, new Date(scheduledDate)); }

  @Patch(':id/assign-technician')
  @RequirePermissions('bookings:manage')
  assign(@CurrentUser() user: any, @Param('id') id: string, @Body('technicianId') technicianId: string) { return this.bookings.assignTechnician(user.tenantId, id, technicianId, user.id); }

  @Patch(':id/reschedule')
  @RequirePermissions('bookings:manage')
  reschedule(@CurrentUser() user: any, @Param('id') id: string, @Body('scheduledDate') scheduledDate: string) { return this.bookings.reschedule(user.tenantId, id, new Date(scheduledDate), user.id); }

  @Patch(':id/cancel')
  @RequirePermissions('bookings:manage')
  cancel(@CurrentUser() user: any, @Param('id') id: string, @Body('reason') reason?: string) { return this.bookings.cancel(user.tenantId, id, reason, user.id); }
}
