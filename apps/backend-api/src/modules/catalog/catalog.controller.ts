import { Body, Controller, Get, Patch, Post, Query, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CatalogService } from './catalog.service';

@ApiTags('Catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('services')
  services(@CurrentUser() user: any, @Query('includeInactive') includeInactive?: string) {
    return this.catalog.services(user.tenantId, includeInactive === 'true');
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RbacGuard)
  @RequirePermissions('inventory:manage')
  @Post('services')
  createService(@CurrentUser() user: any, @Body() body: { name: string; description?: string; basePrice: number; durationMinutes?: number; active?: boolean }) {
    return this.catalog.createService(user.tenantId, body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RbacGuard)
  @RequirePermissions('inventory:manage')
  @Patch('services/:id')
  updateService(@CurrentUser() user: any, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.catalog.updateService(user.tenantId, id, body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('products')
  products(@CurrentUser() user: any) {
    return this.catalog.products(user.tenantId);
  }
}
