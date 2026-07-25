import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ description: 'Name of the category', example: 'Athlete' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Short code for the category', example: 'ATH' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Color hex code for UI', example: '#FF5733' })
  @IsString()
  @IsNotEmpty()
  color!: string;

  @ApiProperty({ description: 'Icon URL or class name', required: false })
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiProperty({ description: 'Whether they have meal access', default: false })
  @IsBoolean()
  @IsOptional()
  hasMealAccess?: boolean;
}
