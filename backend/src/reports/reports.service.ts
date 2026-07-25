import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as xlsx from 'xlsx';
import type { Response } from 'express';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async exportAccessLogs(res: Response) {
    const logs = await this.prisma.accessLog.findMany({
      include: {
        participant: {
          include: { category: true }
        },
        zone: true,
        device: true,
      },
      orderBy: { timestamp: 'desc' },
      take: 5000 // Limit for safety
    });

    const data = logs.map(log => ({
      'Date & Time': log.timestamp.toLocaleString('en-GB', { timeZone: 'Asia/Tashkent' }),
      'Participant Name': log.participant?.fullName || 'N/A',
      'Category': log.participant?.category?.name || 'N/A',
      'Zone': log.zone?.name || 'N/A',
      'Type': log.type,
      'Status': log.granted ? 'GRANTED' : 'DENIED',
      'Reason': log.reason || '',
      'Device': log.device?.name || 'N/A',
    }));

    const worksheet = xlsx.utils.json_to_sheet(data);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Access Logs');

    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="access-logs.xlsx"');
    res.send(buffer);
  }

  async exportMealLogs(res: Response) {
    const logs = await this.prisma.mealLog.findMany({
      include: {
        participant: {
          include: { category: true }
        },
        device: true,
      },
      orderBy: { timestamp: 'desc' },
      take: 5000
    });

    const data = logs.map(log => ({
      'Date & Time': log.timestamp.toLocaleString('en-GB', { timeZone: 'Asia/Tashkent' }),
      'Participant Name': log.participant?.fullName || 'N/A',
      'Category': log.participant?.category?.name || 'N/A',
      'Meal Type': log.mealType,
      'Status': log.granted ? 'GRANTED' : 'DENIED',
      'Reason': log.reason || '',
      'Device': log.device?.name || 'N/A',
    }));

    const worksheet = xlsx.utils.json_to_sheet(data);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Meal Logs');

    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="meal-logs.xlsx"');
    res.send(buffer);
  }
}
