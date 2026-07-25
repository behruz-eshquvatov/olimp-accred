import { Controller, Get, Param, UseGuards, Res } from '@nestjs/common';
import type { Response } from 'express';
import { BadgesService } from './badges.service';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Badges')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('badges')
export class BadgesController {
  constructor(private readonly badgesService: BadgesService) {}

  @Get(':participantId/generate')
  @Roles('SUPER_ADMIN', 'OPERATOR')
  @ApiOperation({ summary: 'Generate a signed QR token for a participant badge' })
  generateToken(@Param('participantId') participantId: string) {
    return this.badgesService.generateToken(participantId);
  }

  @Get(':participantId/badge-pdf')
  @Roles('SUPER_ADMIN', 'OPERATOR')
  @ApiOperation({ summary: 'Generate a PDF badge for a participant' })
  generatePdfBadge(
    @Param('participantId') participantId: string,
    @Res() res: Response
  ) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=badge-${participantId}.pdf`);
    return this.badgesService.generatePdfBadge(participantId, res);
  }
}
