import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { PdfService } from './pdf.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import * as fs from 'fs';

@Controller('pdf')
@UseGuards(JwtAuthGuard)
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Get('invoice/:id')
  async getInvoicePDF(@Param('id') id: string, @Res() res: Response) {
    const filepath = await this.pdfService.generateInvoicePDF(id);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${id}.pdf`);
    
    const fileStream = fs.createReadStream(filepath);
    fileStream.pipe(res);
  }

  @Get('invoice/:id/xlsx')
  async getInvoiceXlsx(@Param('id') id: string, @Res() res: Response) {
    const { buffer, fileName } = await this.pdfService.generateInvoiceXlsx(id);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
    res.send(buffer);
  }

  @Get('invoice/:id/json')
  async getInvoiceJson(@Param('id') id: string, @Res() res: Response) {
    const data = await this.pdfService.getInvoiceJson(id);

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${id}.json`);
    res.json(data);
  }

  @Get('invoice/:id/mhtml')
  async getInvoiceMhtml(@Param('id') id: string, @Res() res: Response) {
    const { content, fileName } = await this.pdfService.generateInvoiceMhtml(id);

    res.setHeader('Content-Type', 'message/rfc822');
    res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
    res.send(content);
  }

  @Get('invoice/:id/pdf-from-xlsx')
  async getInvoicePdfFromXlsx(@Param('id') id: string, @Res() res: Response) {
    const filepath = await this.pdfService.generateInvoicePdfFromXlsx(id);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${id}.pdf`);

    const fileStream = fs.createReadStream(filepath);
    fileStream.pipe(res);
  }
}
