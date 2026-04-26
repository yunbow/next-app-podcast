import "server-only";
import { prisma } from "@/lib/prisma/client";

export async function getUserPlaylists(userId: string) {
  return prisma.playlist.findMany({
    where: {
      userId,
    },
    include: {
      items: {
        include: {
          episode: {
            include: {
              podcast: true,
            },
          },
        },
        orderBy: {
          order: "asc",
        },
        take: 3,
      },
      _count: {
        select: {
          items: true,
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });
}

export async function getPlaylistById(id: string, userId: string) {
  return prisma.playlist.findFirst({
    where: {
      id,
      userId,
    },
    include: {
      items: {
        include: {
          episode: {
            include: {
              podcast: true,
            },
          },
        },
        orderBy: {
          order: "asc",
        },
      },
    },
  });
}

export async function createPlaylist(userId: string, name: string, description?: string, isPublic = false) {
  return prisma.playlist.create({
    data: {
      userId,
      name,
      description,
      isPublic,
    },
  });
}

export async function updatePlaylist(
  id: string,
  userId: string,
  data: { name?: string; description?: string; isPublic?: boolean }
) {
  return prisma.playlist.updateMany({
    where: {
      id,
      userId,
    },
    data,
  });
}

export async function deletePlaylist(id: string, userId: string) {
  return prisma.playlist.deleteMany({
    where: {
      id,
      userId,
    },
  });
}

export async function addEpisodeToPlaylist(playlistId: string, episodeId: string, userId: string) {
  // Verify playlist ownership
  const playlist = await prisma.playlist.findFirst({
    where: {
      id: playlistId,
      userId,
    },
    include: {
      items: {
        orderBy: {
          order: "desc",
        },
        take: 1,
      },
    },
  });

  if (!playlist) {
    throw new Error("プレイリストが見つかりません");
  }

  const nextOrder = playlist.items.length > 0 ? playlist.items[0].order + 1 : 0;

  return prisma.playlistItem.create({
    data: {
      playlistId,
      episodeId,
      order: nextOrder,
    },
  });
}

export async function removeEpisodeFromPlaylist(playlistId: string, episodeId: string, userId: string) {
  // Verify playlist ownership
  const playlist = await prisma.playlist.findFirst({
    where: {
      id: playlistId,
      userId,
    },
  });

  if (!playlist) {
    throw new Error("プレイリストが見つかりません");
  }

  return prisma.playlistItem.deleteMany({
    where: {
      playlistId,
      episodeId,
    },
  });
}
