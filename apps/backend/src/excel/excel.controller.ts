import { Controller, Post, Get, Param, Body, UseInterceptors, UploadedFile, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ExcelService } from './excel.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('excel')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExcelController {
  constructor(private readonly excelService: ExcelService) {}

  @Post('parse')
  @Roles('ADMIN', 'ACCOUNTS')
  @UseInterceptors(FileInterceptor('file'))
  async parseExcel(
    @UploadedFile() file: Express.Multer.File,
    @Body('mapping') mapping?: string,
  ) {
    const mappingObj = mapping ? JSON.parse(mapping) : null;
    return this.excelService.parseExcel(file, mappingObj);
  }

  @Post('mappings')
  @Roles('ADMIN', 'ACCOUNTS')
  async saveMapping(
    @Body('name') name: string,
    @Body('description') description: string,
    @Body('mappingConfig') mappingConfig: any,
  ) {
    return this.excelService.saveMapping(name, description, mappingConfig);
  }

  @Get('mappings')
  async getMappings() {
    return this.excelService.getMappings();
  }

  @Get('mappings/:id')
  async getMapping(@Param('id') id: string) {
    return this.excelService.getMapping(id);
  }
}
