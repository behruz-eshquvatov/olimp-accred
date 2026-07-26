import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const today = new Date();
    const startOfDay = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));

    // 1. Total Participants
    const totalParticipants = await this.prisma.participant.count();

    // 2. Active Badges
    const activeBadges = await this.prisma.participant.count({
      where: { status: 'ACTIVE' },
    });

    // 3. People in Zones (Live) -> Unique participants who scanned IN recently
    const peopleInZones = await this.prisma.accessLog.count({
      where: {
        type: 'IN',
        granted: true,
      },
    });

    // 4. Today Meal Scans
    const todayMealScans = await this.prisma.mealLog.count({
      where: {
        date: startOfDay,
        granted: true,
      },
    });

    // 5. Zone Occupancy List
    const allZones = await this.prisma.zone.findMany({
      include: {
        accessLogs: {
          where: { granted: true },
        },
      },
    });

    const colors = ['border-l-amber-500', 'border-l-violet-500', 'border-l-emerald-500', 'border-l-blue-500', 'border-l-pink-500'];
    const maxCapacities: Record<string, number> = {
      'GATE-01': 1000,
      'REST': 600,
      'VIP-01': 200,
      'MPC': 400,
      'ARENA-A': 1500,
    };

    const zonesData = allZones.map((z, idx) => {
      const count = z.accessLogs.length;
      const max = maxCapacities[z.code] || 500;
      const percent = (count / max) * 100;
      let status = 'NORMAL';
      if (percent >= 80) status = 'BUSY';

      return {
        id: z.id,
        name: z.name,
        code: z.code,
        count,
        max,
        status,
        color: colors[idx % colors.length],
      };
    });

    // 6. Recent Access Logs (Top 15)
    const logs = await this.prisma.accessLog.findMany({
      take: 15,
      orderBy: { timestamp: 'desc' },
      include: {
        participant: {
          include: { category: true },
        },
        zone: true,
      },
    });

    const recentLogs = logs.map((l) => ({
      id: l.id,
      time: new Date(l.timestamp).toLocaleTimeString('en-US', { hour12: false }),
      name: l.participant?.fullName || 'Unknown Participant',
      category: l.participant?.category?.name || 'GUEST',
      zone: l.zone?.name || 'Unknown Zone',
      result: l.granted ? 'GRANTED' : 'DENIED',
      reason: l.reason || (l.granted ? 'Access granted' : 'Access denied'),
    }));

    // 7. Scanning Dynamics Chart (Group actual PostgreSQL logs by hours for today)
    const todayLogs = await this.prisma.accessLog.findMany({
      where: { timestamp: { gte: startOfDay } },
      select: { timestamp: true },
    });

    const hoursMap: Record<string, number> = { '08:00': 0, '10:00': 0, '12:00': 0, '14:00': 0, '16:00': 0, '18:00': 0, '20:00': 0 };
    for (const l of todayLogs) {
      const h = new Date(l.timestamp).getHours();
      if (h <= 8) hoursMap['08:00']++;
      else if (h <= 10) hoursMap['10:00']++;
      else if (h <= 12) hoursMap['12:00']++;
      else if (h <= 14) hoursMap['14:00']++;
      else if (h <= 16) hoursMap['16:00']++;
      else if (h <= 18) hoursMap['18:00']++;
      else hoursMap['20:00']++;
    }

    const chartData = Object.entries(hoursMap).map(([time, scans]) => ({ time, scans }));

    return {
      stats: [
        { title: 'Total Participants', value: totalParticipants.toLocaleString() },
        { title: 'Active Badges', value: activeBadges.toLocaleString() },
        { title: 'People in Zones (Live)', value: peopleInZones.toLocaleString() },
        { title: 'Today Meal Scans (Lunch)', value: todayMealScans.toLocaleString() },
      ],
      zones: zonesData,
      recentLogs,
      chartData,
    };
  }

  async getScanners() {
    const today = new Date();
    const startOfDay = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));

    const devices = await this.prisma.device.findMany({
      include: {
        zone: true,
        accessLogs: {
          take: 10,
          orderBy: { timestamp: 'desc' },
          include: {
            participant: { include: { category: true } },
            scannedBy: { include: { role: true } },
            zone: true,
          },
        },
        mealLogs: {
          take: 10,
          orderBy: { timestamp: 'desc' },
          include: {
            participant: { include: { category: true } },
          },
        },
      },
    });

    return devices.map((d) => {
      const todayAccessCount = d.accessLogs.filter((l) => new Date(l.timestamp) >= startOfDay).length;
      const todayMealCount = d.mealLogs.filter((l) => new Date(l.timestamp) >= startOfDay).length;
      const totalToday = todayAccessCount + todayMealCount;
      const totalAllTime = d.accessLogs.length + d.mealLogs.length;

      let operatorName = '-- (No operator logged in yet)';
      let operatorUsername = '--';
      let operatorRole = '--';
      if (d.accessLogs.length > 0 && d.accessLogs[0].scannedBy) {
        const op = d.accessLogs[0].scannedBy as any;
        operatorName = op.fullName;
        operatorUsername = op.username;
        operatorRole = op.role?.name || 'OPERATOR';
      }

      let lastScanText = '-- (No scan history recorded)';
      let lastScanTime = '--';
      let lastScanStatus = 'NORMAL';
      let lastScanTimestamp = 0;

      if (d.accessLogs.length > 0) {
        const latest = d.accessLogs[0];
        const pName = latest.participant?.fullName || 'Unknown Participant';
        const catName = latest.participant?.category?.name || 'GUEST';
        lastScanText = `${latest.granted ? 'GRANTED' : 'DENIED'} [${latest.type}] — ${pName} (${catName})`;
        lastScanTime = new Date(latest.timestamp).toLocaleTimeString('en-US', { hour12: false });
        lastScanStatus = latest.granted ? 'GRANTED' : 'DENIED';
        lastScanTimestamp = new Date(latest.timestamp).getTime();
      }

      if (d.mealLogs.length > 0) {
        const latest = d.mealLogs[0];
        const mealTs = new Date(latest.timestamp).getTime();
        if (mealTs > lastScanTimestamp) {
          const pName = latest.participant?.fullName || 'Unknown Participant';
          const catName = latest.participant?.category?.name || 'GUEST';
          lastScanText = `${latest.granted ? 'SERVED MEAL' : 'MEAL DENIED'} [${latest.mealType}] — ${pName} (${catName})`;
          lastScanTime = new Date(latest.timestamp).toLocaleTimeString('en-US', { hour12: false });
          lastScanStatus = latest.granted ? 'GRANTED' : 'DENIED';
        }
      }

      return {
        id: d.id,
        deviceId: d.deviceId,
        name: d.name,
        zone: d.zone
          ? { id: d.zone.id, name: d.zone.name, code: d.zone.code }
          : { id: 'unassigned', name: '-- (No fixed zone assigned)', code: 'ALL' },
        operator: {
          name: operatorName,
          username: operatorUsername,
          role: operatorRole,
        },
        status: totalAllTime > 0 ? 'ONLINE' : 'IDLE',
        totalToday,
        totalAllTime,
        lastScan: {
          text: lastScanText,
          time: lastScanTime,
          status: lastScanStatus,
        },
      };
    });
  }
}
