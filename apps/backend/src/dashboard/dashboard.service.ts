import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as moment from 'moment-timezone';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getMetrics() {
    const now = moment().tz('Asia/Kolkata');
    const startOfMonth = now.clone().startOf('month').toDate();
    const endOfMonth = now.clone().endOf('month').toDate();

    const [
      totalCustomers,
      activeContracts,
      totalInvoices,
      monthlyInvoices,
      draftInvoices,
      paidInvoices,
      overdueInvoices,
      monthlyRevenue,
      totalRevenue,
    ] = await Promise.all([
      this.prisma.customer.count({ where: { isActive: true } }),
      this.prisma.contract.count({ where: { isActive: true } }),
      this.prisma.invoice.count(),
      this.prisma.invoice.count({
        where: {
          invoiceDate: { gte: startOfMonth, lte: endOfMonth },
        },
      }),
      this.prisma.invoice.count({ where: { status: 'DRAFT' } }),
      this.prisma.invoice.count({ where: { status: 'PAID' } }),
      this.prisma.invoice.count({
        where: {
          status: { in: ['SENT', 'APPROVED'] },
          dueDate: { lt: new Date() },
        },
      }),
      this.prisma.invoice.aggregate({
        where: {
          invoiceDate: { gte: startOfMonth, lte: endOfMonth },
          status: { not: 'CANCELLED' },
        },
        _sum: { totalAmount: true },
      }),
      this.prisma.invoice.aggregate({
        where: { status: 'PAID' },
        _sum: { totalAmount: true },
      }),
    ]);

    return {
      totalCustomers,
      activeContracts,
      totalInvoices,
      monthlyInvoices,
      draftInvoices,
      paidInvoices,
      overdueInvoices,
      monthlyRevenue: monthlyRevenue._sum.totalAmount || 0,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
    };
  }

  async getRecentInvoices(limit: number = 10) {
    return this.prisma.invoice.findMany({
      take: limit,
      include: {
        customer: { select: { legalName: true, displayName: true } },
        _count: { select: { lineItems: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getRevenueChart(months: number = 6) {
    const now = moment().tz('Asia/Kolkata');
    const data = [];

    for (let i = months - 1; i >= 0; i--) {
      const monthStart = now.clone().subtract(i, 'months').startOf('month').toDate();
      const monthEnd = now.clone().subtract(i, 'months').endOf('month').toDate();

      const result = await this.prisma.invoice.aggregate({
        where: {
          invoiceDate: { gte: monthStart, lte: monthEnd },
          status: { not: 'CANCELLED' },
        },
        _sum: { totalAmount: true },
        _count: true,
      });

      data.push({
        month: moment(monthStart).format('MMM YYYY'),
        revenue: result._sum.totalAmount || 0,
        count: result._count,
      });
    }

    return data;
  }
}
