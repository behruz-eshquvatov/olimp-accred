import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateZoneDto {
  @ApiProperty({ description: 'The name of the zone', example: 'VIP Lounge' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'A unique short code for the zone', example: 'VIP_LOUNGE' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Whether the zone requires both IN and OUT scanning', default: true })
  @IsBoolean()
  @IsOptional()
  requiresInOut?: boolean;

  @ApiProperty({ description: 'Category IDs allowed in this zone', example: ['uuid-1', 'uuid-2'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  allowedCategoryIds?: string[];
}
