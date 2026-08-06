import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ZonesService } from './zones.service';
import { CreateZoneDto } from './dto/create-zone.dto';
import { UpdateZoneDto } from './dto/update-zone.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Zones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('zones')
export class ZonesController {
  constructor(private readonly zonesService: ZonesService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'ZONE_MANAGER')
  @ApiOperation({ summary: 'Create a new zone (Requires ZONE_MANAGER or SUPER_ADMIN)' })
  create(@Body() createZoneDto: CreateZoneDto) {
    return this.zonesService.create(createZoneDto);
  }

  @Get()
  @Roles('SUPER_ADMIN', 'ZONE_MANAGER', 'OPERATOR', 'MEAL_STAFF', 'DINING_STAFF', 'SCANNER_GUARD')
  @ApiOperation({ summary: 'Get all zones' })
  findAll() {
    return this.zonesService.findAll();
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'ZONE_MANAGER')
  @ApiOperation({ summary: 'Update a zone' })
  update(@Param('id') id: string, @Body() updateZoneDto: UpdateZoneDto) {
    return this.zonesService.update(id, updateZoneDto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'ZONE_MANAGER')
  @ApiOperation({ summary: 'Delete a zone' })
  remove(@Param('id') id: string) {
    return this.zonesService.remove(id);
  }
}
