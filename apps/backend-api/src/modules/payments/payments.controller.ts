import { Body, Controller, Headers, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaymentsService } from './payments.service';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RbacGuard)
  @RequirePermissions('payments:manage')
  @Post('charge')
  charge(
    @CurrentUser() user: any,
    @Headers('Idempotency-Key') idempotencyKey: string | undefined,
    @Body() body: { provider: string; invoiceId?: string; amount: number; currency?: string; source?: string; metadata?: Record<string, unknown> },
  ) {
    return this.payments.charge(body.provider, {
      tenantId: user.tenantId,
      invoiceId: body.invoiceId,
      amount: body.amount,
      currency: body.currency ?? 'USD',
      source: body.source,
      idempotencyKey,
      metadata: body.metadata,
    });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RbacGuard)
  @RequirePermissions('payments:manage')
  @Post(':id/refund')
  refund(@CurrentUser() user: any, @Param('id') id: string, @Body() body: { amount?: number; reason?: string }) {
    return this.payments.refund(user.tenantId, id, body);
  }

  @Post('webhooks/stripe')
  stripeWebhook(@Req() req: Request & { rawBody?: Buffer }, @Headers('stripe-signature') signature?: string) {
    return this.payments.handleStripeWebhook(signature, req.rawBody ?? Buffer.from(JSON.stringify(req.body ?? {})));
  }
}
