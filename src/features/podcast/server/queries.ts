import "server-only";
import { prisma } from "@/lib/prisma/client";
import { Prisma } from "@prisma/client";

const ITEMS_PER_PAGE = 20;

interface GetPodcastsParams {
  search?: string;
  category?: string;
  sort?: string;
  page?: number;
}

interface GetSubscribedPodcastsParams extends GetPodcastsParams {
  userId: string;
}

export async function getSubscribedPodcasts({
  userId,
  search = "",
  category = "",
  sort = "latest",
  page = 1,
}: GetSubscribedPodcastsParams) {
  const skip = (page - 1) * ITEMS_PER_PAGE;

  const where: Prisma.PodcastWhereInput = {
    subscriptions: {
      some: {
        userId,
      },
    },
  };

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { author: { contains: search, mode: "insensitive" } },
    ];
  }

  if (category) {
    where.genres = {
      some: {
        genre: {
          name: category,
        },
      },
    };
  }

  const orderBy: Prisma.PodcastOrderByWithRelationInput = {};
  switch (sort) {
    case "oldest":
      orderBy.createdAt = "asc";
      break;
    case "popular":
      orderBy.subscriptions = { _count: "desc" };
      break;
    case "latest":
    default:
      orderBy.createdAt = "desc";
      break;
  }

  const [podcasts, total] = await Promise.all([
    prisma.podcast.findMany({
      where,
      orderBy,
      skip,
      take: ITEMS_PER_PAGE,
      include: {
        genres: {
          include: {
            genre: true,
          },
        },
        _count: {
          select: {
            episodes: true,
            subscriptions: true,
          },
        },
      },
    }),
    prisma.podcast.count({ where }),
  ]);

  return {
    podcasts,
    totalPages: Math.ceil(total / ITEMS_PER_PAGE),
  };
}

export async function getPodcasts({
  search = "",
  category = "",
  sort = "latest",
  page = 1,
}: GetPodcastsParams) {
  const skip = (page - 1) * ITEMS_PER_PAGE;

  const where: Prisma.PodcastWhereInput = {};

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { author: { contains: search, mode: "insensitive" } },
    ];
  }

  if (category) {
    where.genres = {
      some: {
        genre: {
          name: category,
        },
      },
    };
  }

  const orderBy: Prisma.PodcastOrderByWithRelationInput = {};
  switch (sort) {
    case "oldest":
      orderBy.createdAt = "asc";
      break;
    case "popular":
      orderBy.subscriptions = { _count: "desc" };
      break;
    case "latest":
    default:
      orderBy.createdAt = "desc";
      break;
  }

  const [podcasts, total] = await Promise.all([
    prisma.podcast.findMany({
      where,
      orderBy,
      skip,
      take: ITEMS_PER_PAGE,
      include: {
        genres: {
          include: {
            genre: true,
          },
        },
        _count: {
          select: {
            episodes: true,
            subscriptions: true,
          },
        },
      },
    }),
    prisma.podcast.count({ where }),
  ]);

  return {
    podcasts,
    totalPages: Math.ceil(total / ITEMS_PER_PAGE),
  };
}

export async function getPodcastById(id: string, userId?: string) {
  const podcast = await prisma.podcast.findUnique({
    where: { id },
    include: {
      genres: {
        include: {
          genre: true,
        },
      },
      episodes: {
        orderBy: {
          pubDate: "desc",
        },
        take: 10,
        include: {
          _count: {
            select: { reactions: true, comments: true },
          },
        },
      },
      _count: {
        select: {
          episodes: true,
          subscriptions: true,
        },
      },
    },
  });

  if (!podcast) {
    return null;
  }

  let isSubscribed = false;
  let myReactionEpisodeIds: string[] = [];
  if (userId) {
    const [subscription, myReactions] = await Promise.all([
      prisma.podcastSubscription.findUnique({
        where: {
          userId_podcastId: {
            userId,
            podcastId: id,
          },
        },
      }),
      prisma.episodeReaction.findMany({
        where: {
          userId,
          episodeId: { in: podcast.episodes.map((e) => e.id) },
          type: "heart",
        },
        select: { episodeId: true },
      }),
    ]);
    isSubscribed = !!subscription;
    myReactionEpisodeIds = myReactions.map((r) => r.episodeId);
  }

  return {
    ...podcast,
    isSubscribed,
    myReactionEpisodeIds,
  };
}

export async function getGenres() {
  return prisma.genre.findMany({
    orderBy: {
      name: "asc",
    },
  });
}
