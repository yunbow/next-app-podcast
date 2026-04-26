import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

type EpisodeInput = {
  title: string
  description: string
  audioUrl: string
  duration: number
  pubDate: Date
  episodeNumber: number
}

async function upsertEpisodes(
  prisma: PrismaClient,
  podcastId: string,
  episodes: EpisodeInput[],
): Promise<void> {
  for (const ep of episodes) {
    const existing = await prisma.episode.findFirst({
      where: { podcastId, episodeNumber: ep.episodeNumber },
    })
    if (!existing) {
      await prisma.episode.create({ data: { ...ep, podcastId } })
    }
  }
}

async function upsertPosts(
  prisma: PrismaClient,
  authorId: string,
  contents: string[],
): Promise<{ id: string }[]> {
  const count = await prisma.post.count({ where: { authorId } })
  if (count === 0) {
    const created: { id: string }[] = []
    for (const content of contents) {
      const post = await prisma.post.create({
        data: { content, authorId, visibility: 'public' },
      })
      created.push({ id: post.id })
    }
    return created
  }
  return prisma.post.findMany({ where: { authorId }, select: { id: true } })
}

export async function seedDev(prisma: PrismaClient): Promise<void> {
  console.log('Seeding development data...')

  // --- Users ---
  const hashedPw = await bcrypt.hash('password123', 10)

  // Plan price IDs — resolve via env (matches src/lib/stripe/plans.ts mapping).
  // Fallback placeholders are used when env is unset so re-runs remain idempotent.
  const PREMIUM_PRICE_ID = process.env.STRIPE_PREMIUM_PRICE_ID || 'price_premium_monthly'
  const BASIC_PRICE_ID = process.env.STRIPE_BASIC_PRICE_ID || 'price_basic_monthly'

  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: { stripePriceId: PREMIUM_PRICE_ID },
    create: {
      email: 'alice@example.com',
      username: 'alice',
      name: 'Alice Wonderland',
      password: hashedPw,
      emailVerified: new Date(),
      stripePriceId: PREMIUM_PRICE_ID,
    },
  })

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      username: 'bob',
      name: 'Bob Builder',
      password: hashedPw,
      emailVerified: new Date(),
    },
  })

  const charlie = await prisma.user.upsert({
    where: { email: 'charlie@example.com' },
    update: { stripePriceId: BASIC_PRICE_ID },
    create: {
      email: 'charlie@example.com',
      username: 'charlie',
      name: 'Charlie Chocolate',
      password: hashedPw,
      emailVerified: new Date(),
      stripePriceId: BASIC_PRICE_ID,
    },
  })

  console.log('  ✓ 3 users (alice [premium], bob, charlie [basic])')

  // --- Podcasts ---
  const devcast = await prisma.podcast.upsert({
    where: { rssUrl: 'https://example.com/rss/devcast-weekly' },
    update: {},
    create: {
      title: 'DevCast Weekly',
      description: '週刊ソフトウェア開発の最新トレンドを深掘りするポッドキャスト',
      author: 'DevCast Team',
      rssUrl: 'https://example.com/rss/devcast-weekly',
      language: 'ja',
    },
  })

  const science = await prisma.podcast.upsert({
    where: { rssUrl: 'https://example.com/rss/curious-science' },
    update: {},
    create: {
      title: 'Curious Science',
      description: '身近な疑問から宇宙の謎まで、科学の面白さを伝えるポッドキャスト',
      author: 'Curious Science Lab',
      rssUrl: 'https://example.com/rss/curious-science',
      language: 'ja',
    },
  })

  const startup = await prisma.podcast.upsert({
    where: { rssUrl: 'https://example.com/rss/startup-stories' },
    update: {},
    create: {
      title: 'Startup Stories',
      description: '起業家たちのリアルなストーリーと失敗から学ぶビジネスの本質',
      author: 'Startup Stories Media',
      rssUrl: 'https://example.com/rss/startup-stories',
      language: 'ja',
    },
  })

  console.log('  ✓ 3 podcasts')

  // --- Podcast-Genre relations ---
  const [techGenre, scienceGenre, bizGenre] = await Promise.all([
    prisma.genre.findUnique({ where: { name: 'Technology' } }),
    prisma.genre.findUnique({ where: { name: 'Science' } }),
    prisma.genre.findUnique({ where: { name: 'Business' } }),
  ])

  if (!techGenre || !scienceGenre || !bizGenre) {
    throw new Error('Required genres missing — run seedCommon first.')
  }

  await Promise.all([
    prisma.podcastGenre.upsert({
      where: { podcastId_genreId: { podcastId: devcast.id, genreId: techGenre.id } },
      update: {},
      create: { podcastId: devcast.id, genreId: techGenre.id },
    }),
    prisma.podcastGenre.upsert({
      where: { podcastId_genreId: { podcastId: science.id, genreId: scienceGenre.id } },
      update: {},
      create: { podcastId: science.id, genreId: scienceGenre.id },
    }),
    prisma.podcastGenre.upsert({
      where: { podcastId_genreId: { podcastId: startup.id, genreId: bizGenre.id } },
      update: {},
      create: { podcastId: startup.id, genreId: bizGenre.id },
    }),
  ])

  // --- Episodes (3 per podcast) ---
  await upsertEpisodes(prisma, devcast.id, [
    {
      title: 'Episode 1: AIの未来とエンジニアリング',
      description: 'ChatGPT から Gemini まで、AI 時代のエンジニアに何が求められるか語ります。',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      duration: 3600,
      pubDate: new Date('2026-04-01'),
      episodeNumber: 1,
    },
    {
      title: 'Episode 2: Next.js 16 の新機能完全ガイド',
      description: 'App Router から始まった革命、Next.js 16 で何が変わったのか完全解説。',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      duration: 2700,
      pubDate: new Date('2026-03-15'),
      episodeNumber: 2,
    },
    {
      title: 'Episode 3: TypeScript 厳密モード入門',
      description: 'strict: true で何が嬉しいのか、実例を交えて解説します。',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
      duration: 2400,
      pubDate: new Date('2026-03-01'),
      episodeNumber: 3,
    },
  ])

  await upsertEpisodes(prisma, science.id, [
    {
      title: 'Episode 1: ブラックホールの謎を解く',
      description: '事象の地平線とは何か？スパゲッティ化現象をわかりやすく説明します。',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
      duration: 3300,
      pubDate: new Date('2026-04-10'),
      episodeNumber: 1,
    },
    {
      title: 'Episode 2: ヒトゲノム解読から20年',
      description: 'ゲノム解読が医療と社会にもたらした変革を振り返ります。',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
      duration: 2900,
      pubDate: new Date('2026-03-20'),
      episodeNumber: 2,
    },
    {
      title: 'Episode 3: 気候変動の最前線',
      description: 'IPCC の最新報告書が示す未来と、私たちができることを考えます。',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
      duration: 3100,
      pubDate: new Date('2026-03-05'),
      episodeNumber: 3,
    },
  ])

  await upsertEpisodes(prisma, startup.id, [
    {
      title: 'Episode 1: ゼロからイチへ — 創業期の乗り越え方',
      description: '10社の創業者に聞いた「最初の顧客をどう獲得したか」',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
      duration: 4200,
      pubDate: new Date('2026-04-15'),
      episodeNumber: 1,
    },
    {
      title: 'Episode 2: PMF（プロダクトマーケットフィット）の見つけ方',
      description: 'ユーザーインタビュー100回からわかった PMF のシグナル',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
      duration: 3800,
      pubDate: new Date('2026-04-01'),
      episodeNumber: 2,
    },
    {
      title: 'Episode 3: 資金調達の現実',
      description: 'VC ピッチの場で実際に何が起きているのか、元 VC 目線で語ります。',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
      duration: 3500,
      pubDate: new Date('2026-03-18'),
      episodeNumber: 3,
    },
  ])

  console.log('  ✓ 9 episodes (3 per podcast)')

  // --- Follows (mutual) ---
  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId: alice.id, followingId: bob.id } },
    update: {},
    create: { followerId: alice.id, followingId: bob.id },
  })
  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId: bob.id, followingId: alice.id } },
    update: {},
    create: { followerId: bob.id, followingId: alice.id },
  })
  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId: charlie.id, followingId: bob.id } },
    update: {},
    create: { followerId: charlie.id, followingId: bob.id },
  })
  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId: bob.id, followingId: charlie.id } },
    update: {},
    create: { followerId: bob.id, followingId: charlie.id },
  })

  console.log('  ✓ 4 follows (mutual)')

  // --- Subscriptions ---
  await Promise.all([
    prisma.podcastSubscription.upsert({
      where: { userId_podcastId: { userId: alice.id, podcastId: devcast.id } },
      update: {},
      create: { userId: alice.id, podcastId: devcast.id },
    }),
    prisma.podcastSubscription.upsert({
      where: { userId_podcastId: { userId: alice.id, podcastId: science.id } },
      update: {},
      create: { userId: alice.id, podcastId: science.id },
    }),
    prisma.podcastSubscription.upsert({
      where: { userId_podcastId: { userId: bob.id, podcastId: science.id } },
      update: {},
      create: { userId: bob.id, podcastId: science.id },
    }),
    prisma.podcastSubscription.upsert({
      where: { userId_podcastId: { userId: bob.id, podcastId: startup.id } },
      update: {},
      create: { userId: bob.id, podcastId: startup.id },
    }),
    prisma.podcastSubscription.upsert({
      where: { userId_podcastId: { userId: charlie.id, podcastId: devcast.id } },
      update: {},
      create: { userId: charlie.id, podcastId: devcast.id },
    }),
    prisma.podcastSubscription.upsert({
      where: { userId_podcastId: { userId: charlie.id, podcastId: startup.id } },
      update: {},
      create: { userId: charlie.id, podcastId: startup.id },
    }),
  ])

  console.log('  ✓ 6 subscriptions')

  // --- Posts (3 per user) ---
  const alicePosts = await upsertPosts(prisma, alice.id, [
    'DevCast Weekly の AI エピソード聴いた。「AI を使いこなす側になれ」というメッセージがエンジニアとして刺さった。',
    'TypeScript の strict モード、慣れると型エラーで本番バグを未然に防げてることに気づく。DevCast のエピソード 3 でわかりやすく解説されてたのでおすすめ。',
    'チームに DevCast Weekly をすすめてみたら先輩エンジニアもハマってた。毎週月曜の朝に聴く習慣ができそう。',
  ])

  const bobPosts = await upsertPosts(prisma, bob.id, [
    'Curious Science のブラックホール回、めちゃくちゃわかりやすかった。スパゲッティ化って初めてちゃんと理解できた気がする。',
    'Startup Stories 聴き始めた。PMF の回が特によかった。「ユーザーが引き止めに来たら PMF の証拠」ってフレーズ、刺さりすぎる。',
    '今週末の聴くリスト: Curious Science 気候変動回 + Startup Stories 資金調達回。移動中に全部聴き終えられそう。',
  ])

  const charliePosts = await upsertPosts(prisma, charlie.id, [
    'DevCast Weekly の AI 回、エンジニアの未来像が具体的に語られていてキャリアの参考になった。',
    'Startup Stories の創業期エピソード、最初の顧客獲得の泥臭さがリアルでよかった。スタートアップに転職するか迷ってる自分には刺さりすぎる。',
    'Basic プランに上げて Playlist 機能を試し中。通勤用と週末まとめ聴き用を分けるとかなり快適。',
  ])

  console.log('  ✓ 9 posts (3 per user)')

  // --- Comments (cross-comment) ---
  for (const post of alicePosts) {
    const exists = await prisma.comment.findFirst({
      where: { postId: post.id, userId: bob.id },
    })
    if (!exists) {
      await prisma.comment.create({
        data: { content: 'いい内容ですね！自分も聴いてみます。', postId: post.id, userId: bob.id },
      })
    }
  }
  for (const post of bobPosts) {
    const exists = await prisma.comment.findFirst({
      where: { postId: post.id, userId: alice.id },
    })
    if (!exists) {
      await prisma.comment.create({
        data: { content: 'それ私も気になってた！ありがとう。', postId: post.id, userId: alice.id },
      })
    }
  }
  for (const post of charliePosts) {
    const exists = await prisma.comment.findFirst({
      where: { postId: post.id, userId: bob.id },
    })
    if (!exists) {
      await prisma.comment.create({
        data: { content: '感想シェアありがとう、自分の聴きリストにも入れました。', postId: post.id, userId: bob.id },
      })
    }
  }
  for (const post of bobPosts) {
    const exists = await prisma.comment.findFirst({
      where: { postId: post.id, userId: charlie.id },
    })
    if (!exists) {
      await prisma.comment.create({
        data: { content: '同感です！自分もちょうどそのエピソード聴き終えたところでした。', postId: post.id, userId: charlie.id },
      })
    }
  }

  console.log('  ✓ 12 comments')
  console.log('Development seed complete.')
}
