import { IsString, IsDateString, IsNumber, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class LineItemDto {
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
  @IsNumber()
  discount?: number;

  @IsOptional()
  @IsString()
  discountType?: string;
}

export class CreateInvoiceDto {
  @IsString()
  invoiceNumber: string;

  @IsString()
  customerId: string;

  @IsOptional()
  @IsString()
  contractId?: string;

  @IsDateString()
  invoiceDate: string;

  @IsDateString()
  dueDate: string;

  @IsString()
  billingPeriod: string;

  @IsNumber()
  subtotal: number;

  @IsNumber()
  taxAmount: number;

  @IsNumber()
  totalAmount: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LineItemDto)
  lineItems: LineItemDto[];
}
