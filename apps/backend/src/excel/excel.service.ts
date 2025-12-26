import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as XLSX from 'xlsx';

@Injectable()
export class ExcelService {
  constructor(private prisma: PrismaService) {}

  async parseExcel(file: Express.Multer.File, mapping?: any) {
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    if (mapping) {
      return data.map((row: any) => {
        const mapped = {};
        Object.keys(mapping).forEach((key) => {
          mapped[key] = row[mapping[key]];
        });
        return mapped;
      });
    }

    return data;
  }

  async saveMapping(name: string, description: string, mappingConfig: any) {
    return this.prisma.excelMapping.create({
      data: {
        name,
        description,
        mappingConfig,
      },
    });
  }

  async getMappings() {
    return this.prisma.excelMapping.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMapping(id: string) {
    return this.prisma.excelMapping.findUnique({
      where: { id },
    });
  }
}
