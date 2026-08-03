import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsDateString, ValidateNested, IsArray, IsEnum, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class OfflineAccessLogDto {
  @ApiProperty({ description: 'Participant ID (UUID)' })
  @IsString()
  @IsNotEmpty()
  participant_id!: string;

  @ApiProperty({ description: 'Zone ID (UUID)' })
  @IsString()
  @IsNotEmpty()
  zone_id!: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  deviceId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  scannedById?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiProperty()
  @IsBoolean()
  @IsNotEmpty()
  result!: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  reason?: string;

  @ApiProperty({ description: 'Time of scan (timestamp)' })
  @IsNumber()
  @IsNotEmpty()
  timestamp!: number;
}

export class OfflineMealLogDto {
  @ApiProperty({ description: 'Participant ID (UUID)' })
  @IsString()
  @IsNotEmpty()
  participant_id!: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  deviceId?: string;

  @ApiProperty({ description: 'Meal Type' })
  @IsString()
  @IsNotEmpty()
  meal_type!: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  date?: string;

  @ApiProperty()
  @IsBoolean()
  @IsNotEmpty()
  result!: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  reason?: string;

  @ApiProperty({ description: 'Time of scan (timestamp)' })
  @IsNumber()
  @IsNotEmpty()
  timestamp!: number;
}

export class UploadLogsDto {
  @ApiProperty({ type: [OfflineAccessLogDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OfflineAccessLogDto)
  access_logs?: OfflineAccessLogDto[];

  @ApiProperty({ type: [OfflineMealLogDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OfflineMealLogDto)
  meal_logs?: OfflineMealLogDto[];
}
