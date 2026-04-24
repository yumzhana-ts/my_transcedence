import { PrismaClient } from '../prisma/src/generated/prisma/index.js'

const prisma = new PrismaClient()

async function main() {
  try {
    const users = await prisma.users.findMany();
    console.log('Users:', users);
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

main();