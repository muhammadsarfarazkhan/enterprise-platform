import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ReportingService } from './reporting.service';

@ApiTags('Reporting')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@RequirePermissions('reports:view')
@Controller('reports')
export class ReportingController {
  constructor(private readonly reporting: ReportingService) {}
  @Get('dashboard') dashboard(@CurrentUser() user: any) { return this.reporting.dashboard(user.tenantId); }
  @Get('operational') operational(@CurrentUser() user: any) { return this.reporting.operational(user.tenantId); }
  @Get('technicians') technicians(@CurrentUser() user: any) { return this.reporting.technicianPerformance(user.tenantId); }
}
