import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { JwtService } from '@nestjs/jwt';
import PDFDocument = require('pdfkit');
import * as QRCode from 'qrcode';
import type { Response } from 'express';

@Injectable()
export class BadgesService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService
  ) {}

  async generateToken(participantId: string) {
    const participant = await this.prisma.participant.findUnique({
      where: { id: participantId },
    });

    if (!participant) {
      throw new NotFoundException('Participant not found');
    }

    const payload = {
      sub: participant.id,
      tid: participant.qrTokenId,
    };

    const qrToken = this.jwtService.sign(payload, {
      expiresIn: '3650d', // 10 Years
    });

    return { qrToken };
  }

  async generatePdfBadge(participantId: string, res: Response) {
    const participant = await this.prisma.participant.findUnique({
      where: { id: participantId },
      include: { category: true },
    });

    if (!participant) {
      throw new NotFoundException('Participant not found');
    }

    const { qrToken } = await this.generateToken(participantId);
    const qrImageBuffer = await QRCode.toBuffer(qrToken, { width: 150, margin: 1 });

    const doc = new PDFDocument({
      size: [250, 400], // Badge size roughly 88mm x 140mm
      margin: 0,
    });

    doc.pipe(res);

    // Header banner with category color
    doc.rect(0, 0, 250, 80)
       .fill(participant.category.color || '#3B82F6');

    // Category Name
    doc.fillColor('#FFFFFF')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text(participant.category.name.toUpperCase(), 0, 30, { align: 'center' });

    // Participant Name
    doc.fillColor('#000000')
       .fontSize(14)
       .text(participant.fullName, 0, 100, { align: 'center' });

    // Role / Sport Type
    doc.fontSize(10)
       .fillColor('#666666')
       .text(participant.sportType || 'Staff', 0, 120, { align: 'center' });

    // QR Code
    doc.image(qrImageBuffer, 50, 150, { width: 150 });

    // ID text
    doc.fontSize(8)
       .fillColor('#999999')
       .text(`ID: ${participant.id}`, 0, 310, { align: 'center' });

    doc.end();
  }
}
