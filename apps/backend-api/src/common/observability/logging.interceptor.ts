import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    const startedAt = Date.now();
    return next.handle().pipe(
      tap({
        next: () => this.log(req, context, startedAt),
        error: (error) => this.log(req, context, startedAt, error),
      }),
    );
  }

  private log(req: any, context: ExecutionContext, startedAt: number, error?: unknown) {
    const res = context.switchToHttp().getResponse();
    const payload = {
      requestId: req.requestId,
      method: req.method,
      url: req.originalUrl ?? req.url,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
      userId: req.user?.id,
      tenantId: req.user?.tenantId,
    };
    const line = JSON.stringify(payload);
    if (error) this.logger.error(line, error instanceof Error ? error.stack : undefined);
    else this.logger.log(line);
  }
}
