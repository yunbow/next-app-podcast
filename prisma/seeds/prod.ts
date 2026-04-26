import { PrismaClient } from '@prisma/client'

// Production seed: master data only (genres are handled by seedCommon).
export async function seedProd(_prisma: PrismaClient): Promise<void> {
  console.log('Production mode: master data only.')
}
