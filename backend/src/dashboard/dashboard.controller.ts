import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @Roles('SUPER_ADMIN', 'OPERATOR', 'ZONE_MANAGER')
  @ApiOperation({ summary: 'Get real-time statistics and recent logs from PostgreSQL' })
  async getStats() {
    return this.dashboardService.getStats();
  }

  @Get('scanners')
  @Roles('SUPER_ADMIN', 'OPERATOR', 'ZONE_MANAGER')
  @ApiOperation({ summary: 'Get real-time live mobile scanners monitoring list from PostgreSQL' })
  async getScanners() {
    return this.dashboardService.getScanners();
  }
}
