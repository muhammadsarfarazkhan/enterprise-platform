import { ForbiddenException } from '@nestjs/common';

export const assertTenantMatch = (userTenantId: string, resourceTenantId?: string | null) => {
  if (!resourceTenantId || resourceTenantId !== userTenantId) throw new ForbiddenException('Resource does not belong to current tenant');
};

export const tenantWhere = <T extends object>(tenantId: string, where?: T): T & { tenantId: string } => ({ ...(where ?? {}), tenantId } as T & { tenantId: string });
