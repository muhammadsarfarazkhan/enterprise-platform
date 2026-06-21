import { Module } from '@nestjs/common';
import { WarrantiesController } from './warranties.controller';
import { WarrantiesService } from './warranties.service';
import { WarrantyCertificateService } from './warranty-certificate.service';

@Module({ controllers: [WarrantiesController], providers: [WarrantiesService, WarrantyCertificateService], exports: [WarrantiesService] })
export class WarrantiesModule {}
