import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('settings')
@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('system')
  @ApiOperation({ summary: 'Get global system settings' })
  getSystemSettings() {
    return this.settingsService.getSystemSettings();
  }

  @Put('system')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Update system settings (Super Admin only)' })
  updateSystemSettings(@Body() data: Record<string, string>) {
    return this.settingsService.updateSystemSettings(data);
  }

  @Get('meal-rules')
  @ApiOperation({ summary: 'Get all meal rules' })
  getMealRules() {
    return this.settingsService.getMealRules();
  }

  @Post('meal-rules')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Create a new meal rule' })
  createMealRule(@Body() data: any) {
    return this.settingsService.createMealRule(data);
  }

  @Put('meal-rules/:id')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Update a meal rule' })
  updateMealRule(@Param('id') id: string, @Body() data: any) {
    return this.settingsService.updateMealRule(id, data);
  }

  @Delete('meal-rules/:id')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Delete a meal rule' })
  deleteMealRule(@Param('id') id: string) {
    return this.settingsService.deleteMealRule(id);
  }
}
