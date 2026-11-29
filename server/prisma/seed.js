const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('admin1234', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@skillforge.com' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@skillforge.com',
      passwordHash,
      role: 'ADMIN'
    }
  });

  console.log('Admin seeded:', admin.email);
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());

  