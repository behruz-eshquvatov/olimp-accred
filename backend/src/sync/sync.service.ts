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
    
    const categories = await this.prisma.category.findMany();
    
    const zones = await this.prisma.zone.findMany({
      include: { allowedCats: true },
    });

    const dateStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Tashkent" }); // YYYY-MM-DD
    const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
    const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);

    const mealSchedules = await this.prisma.mealSchedule.findMany({
      where: {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        }
      },
      include: { allowedCats: true },
    });

    return {
      participants,
      categories,
      zones,
      mealSchedules,
    };
  }

  async uploadLogs(uploadLogsDto: UploadLogsDto) {
    const { accessLogs, mealLogs } = uploadLogsDto;

    let accessInserted = 0;
    let mealInserted = 0;

    // Bulk insert access logs
    if (accessLogs && accessLogs.length > 0) {
      const data = accessLogs.map(log => ({
        participantId: log.participantId,
        zoneId: log.zoneId,
        deviceId: log.deviceId,
        scannedById: log.scannedById,
        type: log.type,
        granted: log.granted,
        reason: log.reason,
        timestamp: new Date(log.timestamp),
      }));

      const res = await this.prisma.accessLog.createMany({
        data,
        skipDuplicates: true, // Prevents crashing on retries if using unique constraints
      });
      accessInserted = res.count;
    }

    // Bulk insert meal logs
    if (mealLogs && mealLogs.length > 0) {
      const data = mealLogs.map(log => ({
        participantId: log.participantId,
        deviceId: log.deviceId,
        mealType: log.mealType,
        date: new Date(log.date),
        timestamp: new Date(log.timestamp),
        granted: log.granted,
        reason: log.reason,
      }));

      const res = await this.prisma.mealLog.createMany({
        data,
        skipDuplicates: true,
      });
      mealInserted = res.count;
    }

    return {
      success: true,
      accessLogsInserted: accessInserted,
      mealLogsInserted: mealInserted,
    };
  }
}
