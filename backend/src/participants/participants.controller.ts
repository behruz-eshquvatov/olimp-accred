import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors, UploadedFile, ParseIntPipe, ParseUUIDPipe } from '@nestjs/common';
import { ParticipantsService } from './participants.service';
import { CreateParticipantDto } from './dto/create-participant.dto';
import { UpdateParticipantDto } from './dto/update-participant.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Participants')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('participants')
export class ParticipantsController {
  constructor(private readonly participantsService: ParticipantsService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'OPERATOR')
  @ApiOperation({ summary: 'Create a new participant' })
  create(@Body() createParticipantDto: CreateParticipantDto) {
    return this.participantsService.create(createParticipantDto);
  }

  @Post('debug-qr')
  @Roles('SUPER_ADMIN', 'OPERATOR', 'ZONE_MANAGER', 'DINING_STAFF', 'MEAL_STAFF', 'SCANNER_GUARD')
  @ApiOperation({ summary: 'Debug scanned QR code payload' })
  debugQr(@Body() body: { payload: string }) {
    return this.participantsService.debugQr(body.payload);
  }

  @Get()
  @ApiOperation({ summary: 'Get all participants (with pagination and filtering)' })
  findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('categoryId') categoryId?: string,
    @Query('search') search?: string,
  ) {
    return this.participantsService.findAll(
      skip ? parseInt(skip) : undefined, 
      take ? parseInt(take) : undefined, 
      categoryId, 
      search
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get participant by ID' })
  findOne(@Param('id') id: string) {
    return this.participantsService.findOne(id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'OPERATOR')
  @ApiOperation({ summary: 'Update a participant' })
  update(@Param('id') id: string, @Body() updateParticipantDto: UpdateParticipantDto) {
    return this.participantsService.update(id, updateParticipantDto);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'OPERATOR')
  @ApiOperation({ summary: 'Soft delete (block) a participant' })
  remove(@Param('id') id: string) {
    return this.participantsService.remove(id);
  }

  @Post('import')
  @Roles('SUPER_ADMIN', 'OPERATOR')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Import participants via Excel/CSV file' })
  importExcel(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new Error('File is missing');
    return this.participantsService.importExcel(file.buffer);
  }
}
