import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsDateString, ValidateNested, IsArray, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class OfflineAccessLogDto {
  @ApiProperty({ description: 'Participant ID (UUID)' })
  @IsString()
  @IsNotEmpty()
  participantId!: string;

  @ApiProperty({ description: 'Zone ID (UUID)' })
  @IsString()
  @IsNotEmpty()
  zoneId!: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  deviceId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  scannedById?: string;

  @ApiProperty({ description: 'Direction', enum: ['IN', 'OUT'] })
  @IsEnum(['IN', 'OUT'])
  @IsNotEmpty()
  type!: 'IN' | 'OUT';

  @ApiProperty()
  @IsBoolean()
  @IsNotEmpty()
  granted!: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  reason?: string;

  @ApiProperty({ description: 'Time of scan', type: String, format: 'date-time' })
  @IsDateString()
  @IsNotEmpty()
  timestamp!: string;
}

export class OfflineMealLogDto {
  @ApiProperty({ description: 'Participant ID (UUID)' })
  @IsString()
  @IsNotEmpty()
  participantId!: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  deviceId?: string;

  @ApiProperty({ description: 'Meal Type', enum: ['BREAKFAST', 'LUNCH', 'DINNER'] })
  @IsEnum(['BREAKFAST', 'LUNCH', 'DINNER'])
  @IsNotEmpty()
  mealType!: 'BREAKFAST' | 'LUNCH' | 'DINNER';

  @ApiProperty({ description: 'Date of meal', type: String, format: 'date' })
  @IsDateString()
  @IsNotEmpty()
  date!: string;

  @ApiProperty()
  @IsBoolean()
  @IsNotEmpty()
  granted!: boolean;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  reason?: string;

  @ApiProperty({ description: 'Time of scan', type: String, format: 'date-time' })
  @IsDateString()
  @IsNotEmpty()
  timestamp!: string;
}

export class UploadLogsDto {
  @ApiProperty({ type: [OfflineAccessLogDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OfflineAccessLogDto)
  accessLogs!: OfflineAccessLogDto[];

  @ApiProperty({ type: [OfflineMealLogDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OfflineMealLogDto)
  mealLogs!: OfflineMealLogDto[];
}
