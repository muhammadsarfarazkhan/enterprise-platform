import { Injectable, NotFoundException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../../database/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string, page = 1, limit = 25) {
    return this.prisma.user.findMany({
      where: { tenantId },
      select: { id: true, email: true, role: true, status: true, lastLoginAt: true, createdAt: true, updatedAt: true },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, tenantId },
      select: { id: true, email: true, role: true, status: true, lastLoginAt: true, createdAt: true, updatedAt: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(tenantId: string, dto: CreateUserDto) {
    return this.prisma.user.create({
      data: { tenantId, email: dto.email, role: dto.role, passwordHash: await bcrypt.hash(dto.password, 12), status: 'ACTIVE' },
      select: { id: true, email: true, role: true, status: true, createdAt: true },
    });
  }

  async update(tenantId: string, id: string, data: Record<string, unknown>) {
    await this.findOne(tenantId, id);
    const safeData = { ...data } as Record<string, unknown>;
    delete safeData.password;
    delete safeData.passwordHash;
    return this.prisma.user.update({
      where: { id },
      data: safeData,
      select: { id: true, email: true, role: true, status: true, updatedAt: true },
    });
  }
}
