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
    const qrImageBuffer = await QRCode.toBuffer(qrToken, { width: 180, margin: 1 });

    const doc = new PDFDocument({
      size: [250, 400], // Badge size roughly 88mm x 140mm
      margin: 0,
    });

    doc.pipe(res);

    // Dark Header Banner
    doc.rect(0, 0, 250, 50)
       .fill('#0F172A');

    doc.fillColor('#60A5FA')
       .fontSize(12)
       .font('Helvetica-Bold')
       .text('PRESIDENT OLIMP 2026', 0, 14, { align: 'center' });
    doc.fillColor('#CBD5E1')
       .fontSize(9)
       .font('Helvetica')
       .text('Accreditation System', 0, 30, { align: 'center' });

    // Category Styled like a Badge On Top
    const categoryName = (participant.category?.name || 'PARTICIPANT').toUpperCase();
    doc.rect(45, 60, 160, 24)
       .fill('#E0F2FE');
    doc.fillColor('#0369A1')
       .fontSize(10)
       .font('Helvetica-Bold')
       .text(categoryName, 45, 67, { align: 'center', width: 160 });

    // Prominent Centered QR Code
    doc.image(qrImageBuffer, 35, 95, { width: 180 });

    // Participant Details Under QR Code
    doc.fillColor('#0F172A')
       .fontSize(14)
       .font('Helvetica-Bold')
       .text(participant.fullName, 10, 285, { align: 'center', width: 230 });

    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#475569')
       .text(`${participant.region || 'Uzbekistan Team'} ${participant.sportType ? '• ' + participant.sportType : ''}`, 10, 305, { align: 'center', width: 230 });

    // Clean Footer without ID or redundant text
    doc.rect(0, 355, 250, 45)
       .fill('#F8FAFC');

    doc.end();
  }
}
