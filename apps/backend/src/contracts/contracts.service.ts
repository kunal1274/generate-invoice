import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';

@Injectable()
export class ContractsService {
  constructor(private prisma: PrismaService) {}

  async create(createContractDto: CreateContractDto) {
    return this.prisma.contract.create({
      data: createContractDto,
      include: {
        customer: true,
        template: true,
      },
    });
  }

  async findAll(filters?: { customerId?: string; isActive?: boolean }) {
    const where: any = {};

    if (filters?.customerId) {
      where.customerId = filters.customerId;
    }

    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive;
    }

    return this.prisma.contract.findMany({
      where,
      include: {
        customer: true,
        template: true,
        _count: {
          select: { invoices: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id },
      include: {
        customer: true,
        template: true,
        invoices: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!contract) {
      throw new NotFoundException('Contract not found');
    }

    return contract;
  }

  async findActiveContracts() {
    return this.prisma.contract.findMany({
      where: {
        isActive: true,
        autoGenerate: true,
        OR: [
          { endDate: null },
          { endDate: { gte: new Date() } },
        ],
      },
      include: {
        customer: true,
        template: true,
      },
    });
  }

  async update(id: string, updateContractDto: UpdateContractDto) {
    await this.findOne(id);

    return this.prisma.contract.update({
      where: { id },
      data: updateContractDto,
      include: {
        customer: true,
        template: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.contract.delete({
      where: { id },
    });
  }
}
