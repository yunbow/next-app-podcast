import { PrismaClient } from '@prisma/client'

const GENRES = [
  'Technology',
  'Science',
  'Business',
  'Comedy',
  'True Crime',
  'Education',
  'News',
  'Health & Fitness',
] as const

export async function seedCommon(prisma: PrismaClient): Promise<void> {
  console.log('Seeding common data...')
  for (const name of GENRES) {
    await prisma.genre.upsert({
      where: { name },
      update: {},
      create: { name },
    })
  }
  console.log(`  ✓ ${GENRES.length} genres`)
}
