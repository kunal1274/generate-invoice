import { IsEmail, IsString, MinLength, IsEnum, IsOptional, IsBoolean } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  name: string;

  @IsEnum(['ADMIN', 'ACCOUNTS', 'VIEWER'])
  role: 'ADMIN' | 'ACCOUNTS' | 'VIEWER';

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
