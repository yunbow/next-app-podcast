import { PrismaClient } from '@prisma/client'
import { seedCommon } from './seeds/common'
import { seedDev } from './seeds/dev'
import { seedProd } from './seeds/prod'

const prisma = new PrismaClient()

type SeedMode = 'dev' | 'prod'

function resolveMode(): SeedMode {
  const envMode = process.env.SEED_MODE
  if (envMode !== undefined) {
    if (envMode !== 'dev' && envMode !== 'prod') {
      throw new Error(`Invalid SEED_MODE "${envMode}". Must be "dev" or "prod".`)
    }
    return envMode as SeedMode
  }
  return process.env.NODE_ENV === 'development' ? 'dev' : 'prod'
}

async function main(): Promise<void> {
  const mode = resolveMode()

  if (process.env.NODE_ENV === 'production' && mode === 'dev') {
    throw new Error(
      'Refusing to run dev seed in production (NODE_ENV=production + SEED_MODE=dev).',
    )
  }

  console.log(`[seed] mode=${mode}`)

  await seedCommon(prisma)

  if (mode === 'dev') {
    await seedDev(prisma)
  } else {
    await seedProd(prisma)
  }

  console.log('[seed] done.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
