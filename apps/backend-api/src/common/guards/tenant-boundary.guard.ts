import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class TenantBoundaryGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const userTenantId = req.user?.tenantId;
    if (!userTenantId) return true;

    const candidateTenantIds = [req.headers['x-tenant-id'], req.params?.tenantId, req.query?.tenantId, req.body?.tenantId]
      .flat()
      .filter(Boolean)
      .map(String);

    const hasCrossTenantAccess = candidateTenantIds.some((tenantId) => tenantId !== userTenantId);
    if (hasCrossTenantAccess) throw new ForbiddenException('Cross-tenant access is not allowed');
    return true;
  }
}
