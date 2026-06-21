import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InventoryMovementType } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { InventoryService } from './inventory.service';

@ApiTags('Inventory')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@RequirePermissions('inventory:manage')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly service: InventoryService) {}

  @Get()
  findAll(@CurrentUser() user: any, @Query() query: PaginationDto) { return this.service.findAll(user.tenantId, query.page, query.limit); }
  @Get(':id')
  findOne(@CurrentUser() user: any, @Param('id') id: string) { return this.service.findOne(user.tenantId, id); }
  @Post()
  create(@CurrentUser() user: any, @Body() body: { sku: string; name: string; description?: string; price: number; active?: boolean; initialStock?: number; location?: string }) { return this.service.create(user.tenantId, body); }
  @Patch(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() body: Record<string, unknown>) { return this.service.update(user.tenantId, id, body); }
  @Post(':id/movements')
  move(@CurrentUser() user: any, @Param('id') id: string, @Body() body: { type: InventoryMovementType; quantity: number; location?: string; reason?: string }) { return this.service.moveStock(user.tenantId, id, body); }
}
