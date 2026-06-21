import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DealersService } from './dealers.service';

@ApiTags('Dealers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@RequirePermissions('dealers:manage')
@Controller('dealers')
export class DealersController {
  constructor(private readonly service: DealersService) {}

  @Get()
  findAll(@CurrentUser() user: any, @Query() query: PaginationDto) { return this.service.findAll(user.tenantId, query.page, query.limit); }
  @Get('commissions')
  commissions(@CurrentUser() user: any, @Query('dealerId') dealerId?: string) { return this.service.commissions(user.tenantId, dealerId); }
  @Patch('commissions/:id/approve')
  approveCommission(@CurrentUser() user: any, @Param('id') id: string) { return this.service.approveCommission(user.tenantId, id); }
  @Patch('commissions/:id/paid')
  paidCommission(@CurrentUser() user: any, @Param('id') id: string) { return this.service.markCommissionPaid(user.tenantId, id); }
  @Get(':id')
  findOne(@CurrentUser() user: any, @Param('id') id: string) { return this.service.findOne(user.tenantId, id); }
  @Post()
  create(@CurrentUser() user: any, @Body() body: Record<string, unknown>) { return this.service.create(user.tenantId, body); }
  @Patch(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() body: Record<string, unknown>) { return this.service.update(user.tenantId, id, body); }
}
