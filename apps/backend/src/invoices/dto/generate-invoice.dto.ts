import { IsString, IsOptional, IsArray, ValidateNested, IsNumber, IsDateString, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

class GenerateLineItemDto {
  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  hsnSac?: string;

  @IsNumber()
  quantity: number;

  @IsNumber()
  rate: number;

  @IsOptional()
  @IsString()
  uom?: string;

  @IsOptional()
  @IsNumber()
  discount?: number;

  @IsOptional()
  @IsString()
  discountType?: string;

  @IsOptional()
  @IsNumber()
  gstRate?: number;
}

export class GenerateInvoiceDto {
  @IsString()
  contractId: string;

  @IsOptional()
  @IsString()
  templateId?: string;

  @IsOptional()
  @IsString()
  invoiceNumber?: string;

  @IsOptional()
  @IsString()
  billingPeriod?: string;

  @IsOptional()
  @IsDateString()
  invoiceDate?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  termsConditions?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GenerateLineItemDto)
  lineItems: GenerateLineItemDto[];
}
