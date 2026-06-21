import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { MetricsService } from './metrics.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly metrics: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();
    const end = this.metrics.httpDuration.startTimer();
    return next.handle().pipe(
      tap({
        next: () => this.record(req, res, end),
        error: () => this.record(req, res, end),
      }),
    );
  }

  private record(req: any, res: any, end: (labels?: Record<string, string>) => number) {
    const labels = {
      method: req.method,
      route: req.route?.path ?? req.path ?? 'unknown',
      status: String(res.statusCode),
    };
    this.metrics.httpRequests.inc(labels);
    end(labels);
  }
}
