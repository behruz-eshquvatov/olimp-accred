import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AccessScanDto, MealScanDto } from './dto/scan.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class ScanService {
  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2
  ) {}

  async processAccessScan(accessScanDto: AccessScanDto, scannedById: string) {
    const { participantId, zoneId, deviceId, type } = accessScanDto;

    const participant = await this.prisma.participant.findUnique({
      where: { id: participantId },
      include: { category: true },
    });

    if (!participant) {
      return this.logAccess(participantId, zoneId, scannedById, type, false, 'Participant not found', deviceId);
    }

    if (participant.status !== 'ACTIVE') {
      return this.logAccess(participantId, zoneId, scannedById, type, false, `Participant is ${participant.status}`, deviceId);
    }

    const zone = await this.prisma.zone.findUnique({
      where: { id: zoneId },
      include: { allowedCats: true },
    });

    if (!zone) {
      return this.logAccess(participantId, zoneId, scannedById, type, false, 'Zone not found', deviceId);
    }

    const isAllowed = zone.allowedCats.some(cat => cat.id === participant.categoryId);

    if (!isAllowed) {
      return this.logAccess(participantId, zoneId, scannedById, type, false, 'Category not allowed in this zone', deviceId);
    }

    return this.logAccess(participantId, zoneId, scannedById, type, true, 'Access granted', deviceId, zone.name);
  }

  private async logAccess(participantId: string, zoneId: string, scannedById: string, type: string, granted: boolean, reason: string, deviceId?: string, zoneName?: string) {
    // If participantId or zoneId is invalid, we might not be able to log properly if foreign keys strictly enforce it,
    // but assuming they are valid UUIDs from the mobile app DB. If not, Prisma will throw on creation.
    // For safety, we only log if they exist. In a real app we'd validate existence first or use generic logs.
    try {
      await this.prisma.accessLog.create({
        data: {
          participantId,
          zoneId,
          scannedById,
          deviceId,
          type,
          granted,
          reason,
        }
      });
    } catch (e) {
      // Ignore foreign key failures for logging
    }

    if (zoneName) {
      this.eventEmitter.emit('scan.logged', {
        zoneId,
        zoneName,
        type,
        granted,
        timestamp: new Date(),
      });
    }

    return { granted, reason };
  }

  async processMealScan(mealScanDto: MealScanDto) {
    const { participantId, deviceId } = mealScanDto;

    const participant = await this.prisma.participant.findUnique({
      where: { id: participantId },
      include: { category: true },
    });

    if (!participant) {
      return this.logMeal(participantId, 'UNKNOWN', new Date(), false, 'Participant not found', deviceId);
    }

    if (participant.status !== 'ACTIVE') {
      return this.logMeal(participantId, 'UNKNOWN', new Date(), false, `Participant is ${participant.status}`, deviceId);
    }

    if (!participant.category.hasMealAccess) {
      return this.logMeal(participantId, 'UNKNOWN', new Date(), false, 'Category does not have meal access', deviceId);
    }

    // Find current meal schedule
    const now = new Date();
    // In PostgreSQL, date is stored as midnight. We match the date exactly or within today.
    // We can just find schedules where date matches today's date.
    
    const dateStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Tashkent" }); // YYYY-MM-DD
    const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
    const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);

    const schedules = await this.prisma.mealSchedule.findMany({
      where: {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        }
      },
      include: { allowedCats: true },
    });

    const uztDate = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tashkent" }));
    const uztSeconds = uztDate.getHours() * 3600 + uztDate.getMinutes() * 60 + uztDate.getSeconds();
    
    const activeSchedule = schedules.find(s => {
      const dbStartSec = s.startTime.getUTCHours() * 3600 + s.startTime.getUTCMinutes() * 60;
      const dbEndSec = s.endTime.getUTCHours() * 3600 + s.endTime.getUTCMinutes() * 60;
      return uztSeconds >= dbStartSec && uztSeconds <= dbEndSec;
    });

    if (!activeSchedule) {
      return this.logMeal(participantId, 'UNKNOWN', startOfDay, false, 'No active meal schedule right now', deviceId);
    }

    const isCategoryAllowed = activeSchedule.allowedCats.some(cat => cat.id === participant.categoryId);
    if (!isCategoryAllowed) {
      return this.logMeal(participantId, activeSchedule.type, startOfDay, false, 'Category not allowed for this meal', deviceId);
    }

    // Check for double eating
    const existingLog = await this.prisma.mealLog.findFirst({
      where: {
        participantId,
        mealType: activeSchedule.type,
        date: startOfDay,
        granted: true,
      }
    });

    if (existingLog) {
      return this.logMeal(participantId, activeSchedule.type, startOfDay, false, 'Meal already taken today', deviceId);
    }

    return this.logMeal(participantId, activeSchedule.type, startOfDay, true, 'Meal granted', deviceId);
  }

  private async logMeal(participantId: string, mealType: string, date: Date, granted: boolean, reason: string, deviceId?: string) {
    try {
      await this.prisma.mealLog.create({
        data: {
          participantId,
          mealType,
          date,
          granted,
          reason,
          deviceId,
        }
      });
    } catch(e) {
      // Ignore FK errors
    }
    return { granted, reason };
  }
}
