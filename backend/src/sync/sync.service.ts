import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UploadLogsDto } from './dto/sync.dto';

@Injectable()
export class SyncService {
  constructor(private prisma: PrismaService) {}

  async getOfflinePackage() {
    const participants = await this.prisma.participant.findMany({
      where: { status: 'ACTIVE' },
    });
    
    const categories = await this.prisma.category.findMany({
      include: { allowedZones: true },
    });
    
    const zones = await this.prisma.zone.findMany();

    const mealRules = await this.prisma.mealRule.findMany();

    return {
      zones: zones.map(z => {
        const isMeal = z.name.toLowerCase().includes('dining') || z.name.toLowerCase().includes('meal') || z.name.toLowerCase().includes('restaurant') || z.code.toUpperCase().includes('REST');
        return {
          id: z.id,
          name: z.name,
          code: z.code,
          zone_type: isMeal ? 'meal' : 'access',
        };
      }),
      categories: categories.map(c => ({
        id: c.id,
        name: c.name,
        color: c.color || '#2563EB',
        icon: c.icon,
        has_meal_access: c.hasMealAccess,
        allowed_zone_ids: c.allowedZones.map(z => z.id),
      })),
      participants: participants.map(p => ({
        id: p.id,
        full_name: p.fullName,
        category_id: p.categoryId,
        status: p.status.toLowerCase(),
        qr_code: p.qrTokenId,
        photo_url: p.photoUrl,
        pinfl: p.pinfl,
        dob: p.dob,
        document_number: p.documentNum,
        phone: p.phone,
        sport_type: p.sportType,
        region: p.region,
      })),
      meal_schedules: mealRules.map(mr => {
        const p1 = mr.startTime.split(':');
        const p2 = mr.endTime.split(':');
        return {
          id: mr.id,
          date: new Date().toISOString().split('T')[0],
          meal_type: mr.name.toLowerCase().includes('lunch') ? 'lunch' : mr.name.toLowerCase().includes('dinner') ? 'dinner' : 'breakfast',
          start_time: parseInt(p1[0]) * 60 + parseInt(p1[1]),
          end_time: parseInt(p2[0]) * 60 + parseInt(p2[1]),
        };
      }),
    };
  }

  async uploadLogs(uploadLogsDto: UploadLogsDto) {
    const { access_logs, meal_logs } = uploadLogsDto;

    let accessInserted = 0;
    let mealInserted = 0;

    // Bulk insert access logs
    if (access_logs && access_logs.length > 0) {
      const validLogs = access_logs.filter(log => log.participant_id !== 'unknown');
      const data = validLogs.map(log => ({
        participantId: log.participant_id,
        zoneId: log.zone_id,
        deviceId: log.deviceId,
        scannedById: log.scannedById,
        type: log.type || 'IN',
        granted: log.result,
        reason: log.reason,
        timestamp: new Date(log.timestamp),
      }));

      if (data.length > 0) {
        const res = await this.prisma.accessLog.createMany({
          data,
          skipDuplicates: true,
        });
        accessInserted = res.count;
      }
    }

    // Bulk insert meal logs
    if (meal_logs && meal_logs.length > 0) {
      const validMealLogs = meal_logs.filter(log => log.participant_id !== 'unknown');
      const data = validMealLogs.map(log => ({
        participantId: log.participant_id,
        deviceId: log.deviceId,
        mealType: log.meal_type || 'LUNCH',
        date: log.date ? new Date(log.date) : new Date(log.timestamp),
        timestamp: new Date(log.timestamp),
        granted: log.result,
        reason: log.reason,
      }));

      if (data.length > 0) {
        const res = await this.prisma.mealLog.createMany({
          data,
          skipDuplicates: true,
        });
        mealInserted = res.count;
      }
    }

    return {
      success: true,
      accessLogsInserted: accessInserted,
      mealLogsInserted: mealInserted,
    };
  }
}
