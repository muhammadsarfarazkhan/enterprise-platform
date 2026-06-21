import { IsDateString, IsOptional, IsString } from 'class-validator';
export class CreateBookingDto {
  @IsString() customerId!: string;
  @IsOptional() @IsString() dealerId?: string;
  @IsOptional() @IsString() technicianId?: string;
  @IsDateString() scheduledDate!: string;
  @IsOptional() @IsString() notes?: string;
}
