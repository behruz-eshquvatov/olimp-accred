import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AccessScanDto {
  @ApiProperty({ description: 'Participant ID (UUID)' })
  @IsString()
  @IsNotEmpty()
  participantId!: string;

  @ApiProperty({ description: 'Zone ID (UUID)' })
  @IsString()
  @IsNotEmpty()
  zoneId!: string;

  @ApiProperty({ required: false, description: 'Device ID if scanning from a fixed terminal' })
  @IsString()
  @IsOptional()
  deviceId?: string;

  @ApiProperty({ description: 'Direction of scan', enum: ['IN', 'OUT'] })
  @IsEnum(['IN', 'OUT'])
  @IsNotEmpty()
  type!: 'IN' | 'OUT';
}

export class MealScanDto {
  @ApiProperty({ description: 'Participant ID (UUID)' })
  @IsString()
  @IsNotEmpty()
  participantId!: string;

  @ApiProperty({ required: false, description: 'Device ID if scanning from a fixed terminal' })
  @IsString()
  @IsOptional()
  deviceId?: string;
}
