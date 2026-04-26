-- CreateTable
CREATE TABLE "episode_comments" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "episodeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "episode_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "episode_reactions" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "episodeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "episode_reactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "episode_comments_episodeId_idx" ON "episode_comments"("episodeId");

-- CreateIndex
CREATE INDEX "episode_comments_userId_idx" ON "episode_comments"("userId");

-- CreateIndex
CREATE INDEX "episode_reactions_episodeId_idx" ON "episode_reactions"("episodeId");

-- CreateIndex
CREATE UNIQUE INDEX "episode_reactions_userId_episodeId_type_key" ON "episode_reactions"("userId", "episodeId", "type");

-- AddForeignKey
ALTER TABLE "episode_comments" ADD CONSTRAINT "episode_comments_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "episodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode_comments" ADD CONSTRAINT "episode_comments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode_reactions" ADD CONSTRAINT "episode_reactions_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "episodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode_reactions" ADD CONSTRAINT "episode_reactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
