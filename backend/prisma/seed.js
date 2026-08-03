const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding admin user...');

  // Create SUPER_ADMIN role if not exists
  const role = await prisma.role.upsert({
    where: { name: 'SUPER_ADMIN' },
    update: { permissions: ['all'] },
    create: { name: 'SUPER_ADMIN', permissions: ['all'] },
  });

  await prisma.role.upsert({ where: { name: 'OPERATOR' }, update: {}, create: { name: 'OPERATOR', permissions: ['participant.create','participant.read','access.scan'] } });
  await prisma.role.upsert({ where: { name: 'ZONE_MANAGER' }, update: {}, create: { name: 'ZONE_MANAGER', permissions: ['zone.manage','zone.read'] } });
  await prisma.role.upsert({ where: { name: 'MEAL_STAFF' }, update: {}, create: { name: 'MEAL_STAFF', permissions: ['meal.scan'] } });

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin', 10);
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
      fullName: 'Super Admin',
      roleId: role.id,
    },
  });

  console.log('✅ Admin user created: username=admin password=admin');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
