import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AvailabilityStatus } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { TechniciansService } from './technicians.service';

@ApiTags('Technicians')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('technicians')
export class TechniciansController {
  constructor(private readonly service: TechniciansService) {}

  @Get()
  @RequirePermissions('technicians:manage')
  findAll(@CurrentUser() user: any, @Query() query: PaginationDto) { return this.service.findAll(user.tenantId, query.page, query.limit); }
  @Get(':id')
  @RequirePermissions('technicians:manage')
  findOne(@CurrentUser() user: any, @Param('id') id: string) { return this.service.findOne(user.tenantId, id); }
  @Post()
  @RequirePermissions('technicians:manage')
  create(@CurrentUser() user: any, @Body() body: Record<string, unknown>) { return this.service.create(user.tenantId, body); }
  @Patch(':id')
  @RequirePermissions('technicians:manage')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() body: Record<string, unknown>) { return this.service.update(user.tenantId, id, body); }
  @Patch('me/availability')
  @RequirePermissions('jobs:manage_assigned')
  availability(@CurrentUser() user: any, @Body() body: { availability: AvailabilityStatus; latitude?: number; longitude?: number }) { return this.service.updateAvailability(user.tenantId, user.id, body.availability, body.latitude, body.longitude); }
}
