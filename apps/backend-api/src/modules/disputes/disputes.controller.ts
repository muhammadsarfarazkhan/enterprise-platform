import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DisputesService } from './disputes.service';

@ApiTags('Disputes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@RequirePermissions('disputes:manage')
@Controller('disputes')
export class DisputesController {
  constructor(private readonly service: DisputesService) {}

  @Get()
  findAll(@CurrentUser() user: any, @Query() query: PaginationDto) {
    return this.service.findAll(user.tenantId, query.page, query.limit);
  }

  @Get(':id')
  findOne(@CurrentUser() user: any, @Param('id') id: string) {
    return this.service.findOne(user.tenantId, id);
  }

  @Post()
  create(@CurrentUser() user: any, @Body() body: Record<string, unknown>) {
    return this.service.create(user.tenantId, body);
  }

  @Patch(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.service.update(user.tenantId, id, body);
  }
}
