import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TemplatesService {
  constructor(private prisma: PrismaService) {}

  async create(createTemplateDto: any) {
    return this.prisma.invoiceTemplate.create({
      data: createTemplateDto,
    });
  }

  async findAll() {
    return this.prisma.invoiceTemplate.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const template = await this.prisma.invoiceTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    return template;
  }

  async update(id: string, updateTemplateDto: any) {
    await this.findOne(id);

    return this.prisma.invoiceTemplate.update({
      where: { id },
      data: updateTemplateDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.invoiceTemplate.delete({
      where: { id },
    });
  }
}
