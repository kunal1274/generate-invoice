import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { GenerateInvoiceDto } from './dto/generate-invoice.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('invoices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  @Roles('ADMIN', 'ACCOUNTS')
  create(@Body() createInvoiceDto: CreateInvoiceDto, @Request() req) {
    return this.invoicesService.create(createInvoiceDto, req.user.id);
  }

  @Post('generate')
  @Roles('ADMIN', 'ACCOUNTS')
  generate(@Body() generateInvoiceDto: GenerateInvoiceDto, @Request() req) {
    return this.invoicesService.generateInvoice(generateInvoiceDto, req.user.id);
  }

  @Get()
  findAll(
    @Query('customerId') customerId?: string,
    @Query('status') status?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.invoicesService.findAll({ customerId, status, startDate, endDate });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.invoicesService.findOne(id);
  }

  @Post(':id/approve')
  @Roles('ADMIN', 'ACCOUNTS')
  approve(@Param('id') id: string, @Request() req) {
    return this.invoicesService.approve(id, req.user.id);
  }

  @Post(':id/send')
  @Roles('ADMIN', 'ACCOUNTS')
  send(@Param('id') id: string, @Request() req) {
    return this.invoicesService.send(id, req.user.id);
  }

  @Post(':id/mark-paid')
  @Roles('ADMIN', 'ACCOUNTS')
  markPaid(@Param('id') id: string, @Body() paymentData: any, @Request() req) {
    return this.invoicesService.markPaid(id, req.user.id, paymentData);
  }

  @Post(':id/cancel')
  @Roles('ADMIN', 'ACCOUNTS')
  cancel(@Param('id') id: string, @Body('reason') reason: string, @Request() req) {
    return this.invoicesService.cancel(id, req.user.id, reason);
  }
}
