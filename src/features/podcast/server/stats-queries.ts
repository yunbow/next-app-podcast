import "server-only";
import { prisma } from "@/lib/prisma/client";
import type { Podcast, Genre } from "@prisma/client";

interface PodcastListenEntry {
  podcast: Podcast;
  totalMinutes: number;
  episodeCount: number;
}

interface GenreListenEntry {
  genre: Genre;
  totalMinutes: number;
  episodeCount: number;
}

export async function getUserStats(userId: string) {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Overview stats
  const [totalListeningTime, totalEpisodes, totalPodcasts, recentHistory] = await Promise.all([
    // Total listening time (in seconds)
    prisma.playHistory.aggregate({
      where: {
        userId,
      },
      _sum: {
        position: true,
      },
    }),

    // Total episodes listened
    prisma.playHistory.count({
      where: {
        userId,
        completed: true,
      },
    }),

    // Total podcasts subscribed
    prisma.podcastSubscription.count({
      where: {
        userId,
      },
    }),

    // Recent 30 days history
    prisma.playHistory.findMany({
      where: {
        userId,
        playedAt: {
          gte: thirtyDaysAgo,
        },
      },
      include: {
        episode: {
          include: {
            podcast: true,
          },
        },
      },
      orderBy: {
        playedAt: "desc",
      },
    }),
  ]);

  // Calculate daily listening time for the last 30 days
  const dailyListening = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dayStart = new Date(date.setHours(0, 0, 0, 0));
    const dayEnd = new Date(date.setHours(23, 59, 59, 999));

    const dayHistory = recentHistory.filter(
      (h) => h.playedAt >= dayStart && h.playedAt <= dayEnd
    );

    const totalMinutes = dayHistory.reduce((sum, h) => sum + (h.position / 60), 0);

    return {
      date: dayStart.toISOString().split("T")[0],
      minutes: Math.round(totalMinutes),
    };
  }).reverse();

  // Top podcasts (by listening time)
  const podcastListeningTime = recentHistory.reduce((acc, history) => {
    const podcastId = history.episode.podcast.id;
    if (!acc[podcastId]) {
      acc[podcastId] = {
        podcast: history.episode.podcast,
        totalMinutes: 0,
        episodeCount: 0,
      };
    }
    acc[podcastId].totalMinutes += history.position / 60;
    acc[podcastId].episodeCount += 1;
    return acc;
  }, {} as Record<string, PodcastListenEntry>);

  const topPodcasts = Object.values(podcastListeningTime)
    .sort((a, b) => b.totalMinutes - a.totalMinutes)
    .slice(0, 10)
    .map((item) => ({
      podcast: item.podcast,
      totalMinutes: Math.round(item.totalMinutes),
      episodeCount: item.episodeCount,
    }));

  // Top genres
  const genreListeningTime = await prisma.playHistory.findMany({
    where: {
      userId,
      playedAt: {
        gte: thirtyDaysAgo,
      },
    },
    include: {
      episode: {
        include: {
          podcast: {
            include: {
              genres: {
                include: {
                  genre: true,
                },
              },
            },
          },
        },
      },
    },
  });

  const genreStats = genreListeningTime.reduce((acc, history) => {
    history.episode.podcast.genres.forEach(({ genre }) => {
      if (!acc[genre.id]) {
        acc[genre.id] = {
          genre,
          totalMinutes: 0,
          episodeCount: 0,
        };
      }
      acc[genre.id].totalMinutes += history.position / 60;
      acc[genre.id].episodeCount += 1;
    });
    return acc;
  }, {} as Record<string, GenreListenEntry>);

  const topGenres = Object.values(genreStats)
    .sort((a, b) => b.totalMinutes - a.totalMinutes)
    .slice(0, 10)
    .map((item) => ({
      genre: item.genre,
      totalMinutes: Math.round(item.totalMinutes),
      episodeCount: item.episodeCount,
    }));

  return {
    overview: {
      totalListeningMinutes: Math.round((totalListeningTime._sum.position || 0) / 60),
      totalEpisodes,
      totalPodcasts,
      averagePerDay: Math.round(
        dailyListening.reduce((sum, day) => sum + day.minutes, 0) / 30
      ),
    },
    dailyListening,
    topPodcasts,
    topGenres,
  };
}
