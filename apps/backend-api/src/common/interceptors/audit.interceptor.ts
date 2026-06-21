import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    return next.handle().pipe(
      tap(async () => {
        if (!req.user?.tenantId) return;
        await this.prisma.auditLog.create({
          data: {
            tenantId: req.user.tenantId,
            userId: req.user.id,
            action: `${req.method} ${req.route?.path ?? req.url}`,
            entity: context.getClass().name,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
          },
        }).catch(() => undefined);
      }),
    );
  }
}
