import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @UseGuards(RbacGuard)
  @RequirePermissions('orders:manage')
  @Get()
  findAll(@CurrentUser() user: any, @Query() query: PaginationDto) {
    return this.orders.findAll(user.tenantId, query.page, query.limit, user);
  }

  @Get('cart')
  cart(@CurrentUser() user: any) {
    return this.orders.cart(user.tenantId, user.id);
  }

  @Post('cart')
  addToCart(@CurrentUser() user: any, @Body() body: { productId: string; quantity?: number }) {
    return this.orders.addToCart(user.tenantId, user.id, body.productId, body.quantity ?? 1);
  }

  @Post('checkout')
  checkout(@CurrentUser() user: any) {
    return this.orders.checkout(user.tenantId, user.id);
  }

  @UseGuards(RbacGuard)
  @RequirePermissions('orders:manage')
  @Patch(':id/status')
  status(@CurrentUser() user: any, @Param('id') id: string, @Body('status') status: any) {
    return this.orders.updateStatus(user.tenantId, id, status);
  }
}
