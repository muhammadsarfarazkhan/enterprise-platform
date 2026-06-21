import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PortalService } from './portal.service';

@ApiTags('Portal')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('portal')
export class PortalController {
  constructor(private readonly portal: PortalService) {}

  @Get('me') me(@CurrentUser() user: any) { return this.portal.me(user); }
  @Get('dashboard') dashboard(@CurrentUser() user: any) { return this.portal.dashboard(user); }
  @Get('bookings') bookings(@CurrentUser() user: any) { return this.portal.bookings(user); }
  @Get('warranties') warranties(@CurrentUser() user: any) { return this.portal.warranties(user); }
  @Get('invoices') invoices(@CurrentUser() user: any) { return this.portal.invoices(user); }
}
