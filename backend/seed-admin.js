const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
require('dotenv').config();

const prisma = new PrismaClient();

async function main() {
  const email = 'macha@gmail.com'; // Desired admin email
  const password = 'macha';        // Desired admin password
  const idNumber = 'ADMIN001';     // Unique ID number

  console.log('Starting Super Admin seeding...');

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email: email },
    update: {
      password: hashedPassword,
      role: 'super_admin',
    },
    create: {
      fullName: 'Super Admin',
      email: email,
      idNumber: idNumber,
      phoneNumber: '0000000000',
      password: hashedPassword,
      role: 'super_admin',
    },
  });

  console.log('Super Admin successfully created/updated:', admin.email);
}

main()
  .catch((e) => {
    console.error('Error seeding admin:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
