import { Module } from '@nestjs/common';
import { CronService } from './cron.service';
import { InvoicesModule } from '../invoices/invoices.module';
import { ContractsModule } from '../contracts/contracts.module';

@Module({
  imports: [InvoicesModule, ContractsModule],
  providers: [CronService],
})
export class CronModule {}
