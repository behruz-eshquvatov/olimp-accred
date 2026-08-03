import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting comprehensive database seeding...');

  // 1. Create Roles
  const roles = [
    { name: 'SUPER_ADMIN', permissions: ['all'] },
    { name: 'OPERATOR', permissions: ['participant.create', 'participant.read', 'access.scan'] },
    { name: 'ZONE_MANAGER', permissions: ['zone.manage', 'zone.read'] },
    { name: 'MEAL_STAFF', permissions: ['meal.scan'] },
  ];

  const createdRoles: Record<string, any> = {};
  for (const role of roles) {
    createdRoles[role.name] = await prisma.role.upsert({
      where: { name: role.name },
      update: { permissions: role.permissions },
      create: {
        name: role.name,
        permissions: role.permissions,
      },
    });
  }
  console.log('✅ Roles seeded.');

  // 2. Create Users (Admin & Operators)
  const defaultPassword = await bcrypt.hash('admin', 10);
  const operatorPassword = await bcrypt.hash('operator123', 10);
  const testPassword = await bcrypt.hash('test', 10);

  const usersData = [
    { username: 'admin', password: defaultPassword, fullName: 'Super Admin', role: 'SUPER_ADMIN' },
    { username: 'operator1', password: operatorPassword, fullName: 'Gate Entry Operator', role: 'OPERATOR' },
    { username: 'zone_mgr', password: operatorPassword, fullName: 'Zone Supervisor', role: 'ZONE_MANAGER' },
    { username: 'meal_staff', password: operatorPassword, fullName: 'Dining Hall Checkpoint', role: 'MEAL_STAFF' },
    { username: 'test', password: testPassword, fullName: 'Mobile Test Operator', role: 'OPERATOR' },
  ];

  const createdUsers: Record<string, any> = {};
  for (const u of usersData) {
    createdUsers[u.username] = await prisma.user.upsert({
      where: { username: u.username },
      update: { fullName: u.fullName, roleId: createdRoles[u.role].id },
      create: {
        username: u.username,
        password: u.password,
        fullName: u.fullName,
        roleId: createdRoles[u.role].id,
      },
    });
  }
  console.log('✅ System Users seeded.');

  // 3. Create Categories
  const categoriesData = [
    { name: 'Athlete', code: 'ATH', color: '#3B82F6', icon: 'Trophy', hasMealAccess: true },
    { name: 'VIP Guest', code: 'VIP', color: '#8B5CF6', icon: 'Crown', hasMealAccess: true },
    { name: 'Media / Press', code: 'MED', color: '#10B981', icon: 'Camera', hasMealAccess: true },
    { name: 'Staff / Security', code: 'STF', color: '#F59E0B', icon: 'Shield', hasMealAccess: true },
    { name: 'Volunteer', code: 'VOL', color: '#EC4899', icon: 'Heart', hasMealAccess: false },
  ];

  const createdCategories: Record<string, any> = {};
  for (const cat of categoriesData) {
    createdCategories[cat.code] = await prisma.category.upsert({
      where: { code: cat.code },
      update: { name: cat.name, color: cat.color, icon: cat.icon, hasMealAccess: cat.hasMealAccess },
      create: cat,
    });
  }
  console.log('✅ Accreditation Categories seeded.');

  // 4. Create Zones
  const allCatIds = Object.values(createdCategories).map((c) => ({ id: c.id }));
  const mealCatIds = [createdCategories['ATH'], createdCategories['VIP'], createdCategories['MED'], createdCategories['STF']].map((c) => ({ id: c.id }));
  const vipCatIds = [createdCategories['VIP']].map((c) => ({ id: c.id }));
  const pressCatIds = [createdCategories['VIP'], createdCategories['MED']].map((c) => ({ id: c.id }));

  const zonesData = [
    { name: 'Main Gate Entry 01', code: 'GATE-01', requiresInOut: true, allowedCats: allCatIds },
    { name: 'Main Dining Hall', code: 'REST', requiresInOut: false, allowedCats: mealCatIds },
    { name: 'VIP Lounge', code: 'VIP-01', requiresInOut: true, allowedCats: vipCatIds },
    { name: 'Main Press Center', code: 'MPC', requiresInOut: true, allowedCats: pressCatIds },
    { name: 'Competition Arena A', code: 'ARENA-A', requiresInOut: true, allowedCats: allCatIds },
  ];

  const createdZones: Record<string, any> = {};
  for (const z of zonesData) {
    createdZones[z.code] = await prisma.zone.upsert({
      where: { code: z.code },
      update: {
        name: z.name,
        requiresInOut: z.requiresInOut,
        allowedCats: { set: z.allowedCats },
      },
      create: {
        name: z.name,
        code: z.code,
        requiresInOut: z.requiresInOut,
        allowedCats: { connect: z.allowedCats },
      },
    });
  }
  console.log('✅ Physical Access Zones seeded.');

  // 5. Create Devices
  const devicesData = [
    { name: 'Main Gate Terminal 1', deviceId: 'Gate_01', zoneCode: 'GATE-01' },
    { name: 'Dining Hall Scanner 1', deviceId: 'Dining_Scanner_01', zoneCode: 'REST' },
    { name: 'VIP Checkpoint Terminal', deviceId: 'VIP_Scanner_01', zoneCode: 'VIP-01' },
    { name: 'Press Center Terminal', deviceId: 'Press_Scanner_01', zoneCode: 'MPC' },
  ];

  const createdDevices: Record<string, any> = {};
  for (const d of devicesData) {
    createdDevices[d.deviceId] = await prisma.device.upsert({
      where: { deviceId: d.deviceId },
      update: { name: d.name, zoneId: createdZones[d.zoneCode].id },
      create: {
        name: d.name,
        deviceId: d.deviceId,
        zoneId: createdZones[d.zoneCode].id,
      },
    });
  }
  console.log('✅ Scanner Devices seeded.');

  // 6. Create System Settings and Meal Rules
  const defaultSettings = [
    { key: 'EVENT_NAME', value: 'President Olimp 2026' },
    { key: 'OFFLINE_SYNC_INTERVAL', value: '5' },
    { key: 'QR_ENCRYPTION_ALGO', value: 'HMAC-SHA256' },
    { key: 'STRICT_MEAL_RULE', value: 'true' },
  ];

  for (const setting of defaultSettings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: { key: setting.key, value: setting.value },
    });
  }
  console.log('✅ System Settings seeded.');

  const mealRules = [
    { name: 'Breakfast', startTime: '07:00', endTime: '10:00', limitType: 'AUTO', manualLimit: 0 },
    { name: 'Lunch', startTime: '12:00', endTime: '15:00', limitType: 'AUTO', manualLimit: 0 },
    { name: 'Dinner', startTime: '18:00', endTime: '21:00', limitType: 'AUTO', manualLimit: 0 },
  ];

  for (const rule of mealRules) {
    // Upsert isn't straightforward without a unique key on MealRule.name, so we'll just check if it exists
    const existingRule = await prisma.mealRule.findFirst({ where: { name: rule.name } });
    if (existingRule) {
      await prisma.mealRule.update({
        where: { id: existingRule.id },
        data: {
          startTime: rule.startTime,
          endTime: rule.endTime,
          limitType: rule.limitType,
          manualLimit: rule.manualLimit,
          allowedCats: { set: mealCatIds }
        }
      });
    } else {
      await prisma.mealRule.create({
        data: {
          name: rule.name,
          startTime: rule.startTime,
          endTime: rule.endTime,
          limitType: rule.limitType,
          manualLimit: rule.manualLimit,
          allowedCats: { connect: mealCatIds }
        }
      });
    }
  }
  console.log('✅ Meal Rules seeded.');

  // 7. Create Participants
  const participantsData = [
    { fullName: 'Arthur Pendelton', catCode: 'ATH', sport: 'Boxing', region: 'Tashkent City', pinfl: '30101900010011', doc: 'A1002001', phone: '+12025550101' },
    { fullName: 'Elena Rostova', catCode: 'ATH', sport: 'Gymnastics', region: 'Samarkand Region', pinfl: '30202900010022', doc: 'F2003002', phone: '+33123456789' },
    { fullName: 'Marcus Vance', catCode: 'VIP', sport: 'Olympic Committee', region: 'Bukhara Region', pinfl: '30303900010033', doc: 'G3004003', phone: '+442079460000' },
    { fullName: 'Chloe Bennett', catCode: 'MED', sport: 'Sports Illustrated', region: 'Andijan Region', pinfl: '30404900010044', doc: 'C4005004', phone: '+14165550199' },
    { fullName: 'David Kim', catCode: 'STF', sport: 'Security Chief', region: 'Fergana Region', pinfl: '30505900010055', doc: 'K5006005', phone: '+82231234567' },
    { fullName: 'Sophia Martinez', catCode: 'VOL', sport: 'Translator', region: 'Namangan Region', pinfl: '30606900010066', doc: 'E6007006', phone: '+34915550122' },
    { fullName: 'Liam O\'Connor', catCode: 'ATH', sport: 'Swimming', region: 'Kashkadarya Region', pinfl: '30707900010077', doc: 'I7008007', phone: '+35315550133' },
    { fullName: 'Yuki Tanaka', catCode: 'ATH', sport: 'Judo', region: 'Surkhandarya Region', pinfl: '30808900010088', doc: 'J8009008', phone: '+81355550144' },
    { fullName: 'Alexander Wright', catCode: 'VIP', sport: 'Delegation Head', region: 'Jizzakh Region', pinfl: '30909900010099', doc: 'A9010009', phone: '+61255501555' },
    { fullName: 'Jessica Taylor', catCode: 'MED', sport: 'Reuters News', region: 'Navoi Region', pinfl: '31010900010100', doc: 'U1011010', phone: '+12125550166' },
    { fullName: 'Lucas Silva', catCode: 'ATH', sport: 'Athletics', region: 'Syrdarya Region', pinfl: '31111900010111', doc: 'B1112011', phone: '+551155501777' },
    { fullName: 'Anna Müller', catCode: 'VOL', sport: 'Guide', region: 'Khorezm Region', pinfl: '31212900010122', doc: 'G1213012', phone: '+493055501888' },
    { fullName: 'Daniel Rossi', catCode: 'STF', sport: 'Technical Support', region: 'Rep. of Karakalpakstan', pinfl: '31313900010133', doc: 'I1314013', phone: '+390655501999' },
    { fullName: 'Maya Patel', catCode: 'ATH', sport: 'Archery', region: 'Tashkent Region', pinfl: '31414900010144', doc: 'I1415014', phone: '+911155502000' },
    { fullName: 'Thomas Anderson', catCode: 'VIP', sport: 'Sponsor Rep', region: 'Samarkand Region', pinfl: '31515900010155', doc: 'S1516015', phone: '+46855502111' },
  ];

  const createdParticipants: Record<string, any> = {};
  for (const p of participantsData) {
    const existing = await prisma.participant.findUnique({ where: { pinfl: p.pinfl } });
    if (existing) {
      createdParticipants[p.pinfl] = await prisma.participant.update({
        where: { pinfl: p.pinfl },
        data: {
          fullName: p.fullName,
          sportType: p.sport,
          region: p.region,
          documentNum: p.doc,
          phone: p.phone,
          status: 'ACTIVE',
          categoryId: createdCategories[p.catCode].id,
        },
      });
    } else {
      createdParticipants[p.pinfl] = await prisma.participant.create({
        data: {
          fullName: p.fullName,
          sportType: p.sport,
          region: p.region,
          pinfl: p.pinfl,
          documentNum: p.doc,
          phone: p.phone,
          status: 'ACTIVE',
          qrTokenId: crypto.randomUUID(),
          categoryId: createdCategories[p.catCode].id,
        },
      });
    }
  }
  console.log('✅ Participants seeded (15 diverse records).');

  // 8. Create Access Logs (Check-In / Check-Out history)
  const existingAccessLogsCount = await prisma.accessLog.count();
  if (existingAccessLogsCount < 10) {
    const participantList = Object.values(createdParticipants);
    const gateZone = createdZones['GATE-01'];
    const vipZone = createdZones['VIP-01'];
    const arenaZone = createdZones['ARENA-A'];
    const gateDevice = createdDevices['Gate_01'];
    const vipDevice = createdDevices['VIP_Scanner_01'];
    const operatorUser = createdUsers['operator1'];

    const accessLogsToCreate = [
      { p: participantList[0], z: gateZone, d: gateDevice, type: 'IN', granted: true, hoursAgo: 5, reason: null },
      { p: participantList[1], z: gateZone, d: gateDevice, type: 'IN', granted: true, hoursAgo: 4.5, reason: null },
      { p: participantList[2], z: vipZone, d: vipDevice, type: 'IN', granted: true, hoursAgo: 4, reason: null },
      { p: participantList[3], z: gateZone, d: gateDevice, type: 'IN', granted: true, hoursAgo: 3.5, reason: null },
      { p: participantList[5], z: vipZone, d: vipDevice, type: 'IN', granted: false, hoursAgo: 3, reason: 'Unauthorized zone access' },
      { p: participantList[6], z: arenaZone, d: gateDevice, type: 'IN', granted: true, hoursAgo: 2.5, reason: null },
      { p: participantList[7], z: arenaZone, d: gateDevice, type: 'IN', granted: true, hoursAgo: 2, reason: null },
      { p: participantList[0], z: gateZone, d: gateDevice, type: 'OUT', granted: true, hoursAgo: 1.5, reason: null },
      { p: participantList[8], z: vipZone, d: vipDevice, type: 'IN', granted: true, hoursAgo: 1, reason: null },
      { p: participantList[11], z: arenaZone, d: gateDevice, type: 'IN', granted: false, hoursAgo: 0.5, reason: 'Badge expired or invalid' },
      { p: participantList[10], z: gateZone, d: gateDevice, type: 'IN', granted: true, hoursAgo: 0.2, reason: null },
      { p: participantList[13], z: gateZone, d: gateDevice, type: 'IN', granted: true, hoursAgo: 0.1, reason: null },
    ];

    for (const log of accessLogsToCreate) {
      const logTime = new Date(Date.now() - log.hoursAgo * 3600 * 1000);
      await prisma.accessLog.create({
        data: {
          participantId: log.p.id,
          zoneId: log.z.id,
          deviceId: log.d.id,
          scannedById: operatorUser.id,
          timestamp: logTime,
          type: log.type,
          granted: log.granted,
          reason: log.reason,
        },
      });
    }
    console.log('✅ Sample Access Logs seeded.');
  } else {
    console.log('ℹ️ Access Logs already exist, skipping sample logs generation.');
  }

  // 9. Create Meal Logs (Dining Hall scans)
  const existingMealLogsCount = await prisma.mealLog.count();
  if (existingMealLogsCount < 5) {
    const today = new Date();
    const participantList = Object.values(createdParticipants);
    const diningDevice = createdDevices['Dining_Scanner_01'];
    const dateOnly = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));

    const mealLogsToCreate = [
      { p: participantList[0], mealType: 'BREAKFAST', granted: true, hoursAgo: 6, reason: null },
      { p: participantList[1], mealType: 'BREAKFAST', granted: true, hoursAgo: 5.5, reason: null },
      { p: participantList[2], mealType: 'BREAKFAST', granted: true, hoursAgo: 5, reason: null },
      { p: participantList[0], mealType: 'BREAKFAST', granted: false, hoursAgo: 4.8, reason: 'Already served for BREAKFAST today' },
      { p: participantList[3], mealType: 'LUNCH', granted: true, hoursAgo: 2, reason: null },
      { p: participantList[6], mealType: 'LUNCH', granted: true, hoursAgo: 1.5, reason: null },
      { p: participantList[5], mealType: 'LUNCH', granted: false, hoursAgo: 1, reason: 'Category Volunteer not allowed for meals' },
      { p: participantList[8], mealType: 'LUNCH', granted: true, hoursAgo: 0.5, reason: null },
    ];

    for (const mlog of mealLogsToCreate) {
      const logTime = new Date(Date.now() - mlog.hoursAgo * 3600 * 1000);
      await prisma.mealLog.create({
        data: {
          participantId: mlog.p.id,
          deviceId: diningDevice.id,
          mealType: mlog.mealType,
          date: dateOnly,
          timestamp: logTime,
          granted: mlog.granted,
          reason: mlog.reason,
        },
      });
    }
    console.log('✅ Sample Meal Logs seeded.');
  } else {
    console.log('ℹ️ Meal Logs already exist, skipping sample logs generation.');
  }

  console.log('🎉 Database seeding completed successfully! All tables are populated with rich English sample data.');
}

main()
  .catch((e) => {
    console.error('❌ Error during database seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
