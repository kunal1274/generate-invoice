import { IsString, IsEnum, IsDateString, IsOptional, IsBoolean, IsInt } from 'class-validator';

export class CreateContractDto {
  @IsString()
  customerId: string;

  @IsEnum(['MONTHLY', 'QUARTERLY', 'YEARLY'])
  billingFrequency: 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsBoolean()
  autoGenerate?: boolean;

  @IsString()
  invoicePrefix: string;

  @IsOptional()
  @IsInt()
  invoiceNumberStart?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsEnum(['GST', 'NON_GST'])
  taxProfile: 'GST' | 'NON_GST';

  @IsOptional()
  @IsEnum(['INTRA_STATE', 'INTER_STATE'])
  gstType?: 'INTRA_STATE' | 'INTER_STATE';

  @IsOptional()
  @IsString()
  templateId?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
