import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

async function resetSuperAdminPassword() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('❌ DATABASE_URL environment variable is not defined.');
    process.exit(1);
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  const newPasswordRaw = process.argv[2] || 'admin';
  console.log(`🔐 Resetting SuperAdmin password to: "${newPasswordRaw}"...`);

  try {
    // 1. Ensure SUPER_ADMIN role exists
    let superAdminRole = await prisma.role.findFirst({
      where: { name: 'SUPER_ADMIN' },
    });

    if (!superAdminRole) {
      superAdminRole = await prisma.role.create({
        data: {
          name: 'SUPER_ADMIN',
          permissions: ['all'],
        },
      });
      console.log('✅ Created SUPER_ADMIN role.');
    }

    // 2. Hash new password
    const hashedPassword = await bcrypt.hash(newPasswordRaw, 10);

    // 3. Upsert admin user
    const adminUser = await prisma.user.upsert({
      where: { username: 'admin' },
      update: {
        password: hashedPassword,
        roleId: superAdminRole.id,
      },
      create: {
        username: 'admin',
        fullName: 'Super Admin',
        password: hashedPassword,
        roleId: superAdminRole.id,
      },
    });

    console.log(`\n🎉 SuperAdmin password successfully reset!`);
    console.log(`👤 Username: ${adminUser.username}`);
    console.log(`🔑 Password: ${newPasswordRaw}`);
    console.log(`🌐 You can now log into the Web Dashboard at http://localhost:5173\n`);

  } catch (error) {
    console.error('❌ Error resetting SuperAdmin password:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetSuperAdminPassword();
