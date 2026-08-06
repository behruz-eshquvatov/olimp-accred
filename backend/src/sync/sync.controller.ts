import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { SyncService } from './sync.service';
import { UploadLogsDto } from './dto/sync.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Sync (Mobile Offline)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Get('offline-package')
  @Roles('SUPER_ADMIN', 'OPERATOR', 'ZONE_MANAGER', 'DINING_STAFF', 'MEAL_STAFF', 'SCANNER_GUARD')
  @ApiOperation({ summary: 'Get a snapshot of DB for offline mobile use' })
  getOfflinePackage() {
    return this.syncService.getOfflinePackage();
  }

  @Post('upload-logs')
  @Roles('SUPER_ADMIN', 'OPERATOR', 'ZONE_MANAGER', 'DINING_STAFF', 'MEAL_STAFF', 'SCANNER_GUARD')
  @ApiOperation({ summary: 'Bulk upload offline access and meal logs from mobile devices' })
  uploadLogs(@Body() uploadLogsDto: UploadLogsDto) {
    return this.syncService.uploadLogs(uploadLogsDto);
  }
}
