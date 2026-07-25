import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ScanService } from './scan.service';
import { AccessScanDto, MealScanDto } from './dto/scan.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Scan')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('scan')
export class ScanController {
  constructor(private readonly scanService: ScanService) {}

  @Post('access')
  @ApiOperation({ summary: 'Validate access control for a participant' })
  accessScan(@Body() accessScanDto: AccessScanDto, @Request() req: any) {
    const userId = req.user.userId;
    return this.scanService.processAccessScan(accessScanDto, userId);
  }

  @Post('meal')
  @ApiOperation({ summary: 'Validate meal access for a participant' })
  mealScan(@Body() mealScanDto: MealScanDto) {
    return this.scanService.processMealScan(mealScanDto);
  }
}
