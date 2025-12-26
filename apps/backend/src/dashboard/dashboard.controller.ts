import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('metrics')
  getMetrics() {
    return this.dashboardService.getMetrics();
  }

  @Get('recent-invoices')
  getRecentInvoices(@Query('limit') limit?: string) {
    return this.dashboardService.getRecentInvoices(limit ? parseInt(limit) : 10);
  }

  @Get('revenue-chart')
  getRevenueChart(@Query('months') months?: string) {
    return this.dashboardService.getRevenueChart(months ? parseInt(months) : 6);
  }
}
