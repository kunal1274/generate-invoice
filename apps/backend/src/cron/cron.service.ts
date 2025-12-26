import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { InvoicesService } from '../invoices/invoices.service';
import { ContractsService } from '../contracts/contracts.service';
import * as moment from 'moment-timezone';

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  constructor(
    private prisma: PrismaService,
    private invoicesService: InvoicesService,
    private contractsService: ContractsService,
  ) {}

  @Cron('0 0 1 * *', {
    timeZone: 'Asia/Kolkata',
  })
  async handleMonthlyInvoiceGeneration() {
    this.logger.log('Starting monthly invoice generation...');

    try {
      const activeContracts = await this.contractsService.findActiveContracts();
      this.logger.log(`Found ${activeContracts.length} active contracts`);

      const systemUserId = await this.getSystemUserId();
      const billingPeriod = moment().tz('Asia/Kolkata').subtract(1, 'month').format('YYYY-MM');

      let generated = 0;
      let skipped = 0;
      let failed = 0;

      for (const contract of activeContracts) {
        try {
          const existingInvoice = await this.prisma.invoice.findFirst({
            where: {
              contractId: contract.id,
              billingPeriod,
            },
          });

          if (existingInvoice) {
            this.logger.log(`Invoice already exists for contract ${contract.id}, skipping...`);
            skipped++;
            continue;
          }

          const lineItems = await this.getContractLineItems(contract);

          if (lineItems.length === 0) {
            this.logger.warn(`No line items found for contract ${contract.id}, skipping...`);
            skipped++;
            continue;
          }

          await this.invoicesService.generateInvoice(
            {
              contractId: contract.id,
              billingPeriod,
              lineItems,
            },
            systemUserId,
          );

          generated++;
          this.logger.log(`Generated invoice for contract ${contract.id}`);
        } catch (error) {
          failed++;
          this.logger.error(`Failed to generate invoice for contract ${contract.id}:`, error.message);
        }
      }

      this.logger.log(
        `Monthly invoice generation completed. Generated: ${generated}, Skipped: ${skipped}, Failed: ${failed}`,
      );
    } catch (error) {
      this.logger.error('Monthly invoice generation failed:', error.message);
    }
  }

  private async getSystemUserId(): Promise<string> {
    let systemUser = await this.prisma.user.findFirst({
      where: { email: 'system@invoice.com' },
    });

    if (!systemUser) {
      systemUser = await this.prisma.user.create({
        data: {
          email: 'system@invoice.com',
          password: 'system',
          name: 'System',
          role: 'ADMIN',
        },
      });
    }

    return systemUser.id;
  }

  private async getContractLineItems(contract: any): Promise<any[]> {
    return [
      {
        description: `Monthly Service - ${contract.customer.legalName}`,
        hsnSac: '998314',
        quantity: 1,
        rate: 10000,
        discount: 0,
        discountType: 'FLAT',
        gstRate: 18,
      },
    ];
  }
}
