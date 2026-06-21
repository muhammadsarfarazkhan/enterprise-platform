import { Module } from '@nestjs/common';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';
import { WarrantiesModule } from '../warranties/warranties.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { StorageModule } from '../../common/storage/storage.module';

@Module({ imports: [WarrantiesModule, NotificationsModule, StorageModule], controllers: [JobsController], providers: [JobsService], exports: [JobsService] })
export class JobsModule {}
