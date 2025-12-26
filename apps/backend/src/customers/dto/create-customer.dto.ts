import { IsString, IsEmail, IsOptional, IsBoolean, IsArray, IsObject } from 'class-validator';

export class CreateCustomerDto {
  @IsString()
  legalName: string;

  @IsOptional()
  @IsString()
  displayName?: string;

  @IsOptional()
  @IsString()
  gstin?: string;

  @IsOptional()
  @IsString()
  pan?: string;

  @IsObject()
  billingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };

  @IsOptional()
  @IsObject()
  shippingAddress?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };

  @IsArray()
  @IsEmail({}, { each: true })
  email: string[];

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  contactPerson?: string;

  @IsOptional()
  paymentTerms?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
