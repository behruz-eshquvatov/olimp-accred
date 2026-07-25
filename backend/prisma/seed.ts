import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // Create Roles
  const roles = [
    { name: 'SUPER_ADMIN', permissions: ['all'] },
    { name: 'OPERATOR', permissions: ['participant.create', 'participant.read'] },
    { name: 'ZONA_MANAGER', permissions: ['zone.manage', 'zone.read'] },
    { name: 'OSHXONA_XODIMI', permissions: ['meal.scan'] },
  ];

  const createdRoles: Record<string, any> = {};
  for (const role of roles) {
    createdRoles[role.name] = await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: {
        name: role.name,
        permissions: role.permissions,
      },
    });
  }
  console.log('Roles created or already exist.');

  // Create Default Admin User
  const adminPassword = await bcrypt.hash('admin', 10);
  const adminUser = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: adminPassword,
      fullName: 'Super Admin',
      roleId: createdRoles['SUPER_ADMIN'].id,
    },
  });
  console.log('Default Admin user seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
