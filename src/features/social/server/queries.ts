import "server-only";
import { prisma } from "@/lib/prisma/client";

export async function getUserPosts(userId: string) {
  // Get posts from followed users and own posts
  const following = await prisma.follow.findMany({
    where: {
      followerId: userId,
    },
    select: {
      followingId: true,
    },
  });

  const followingIds = following.map((f) => f.followingId);
  const userIds = [userId, ...followingIds];

  return prisma.post.findMany({
    where: {
      authorId: {
        in: userIds,
      },
      OR: [
        { visibility: "public" },
        { visibility: "followers", authorId: { in: followingIds } },
        { authorId: userId },
      ],
    },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
      _count: {
        select: {
          comments: true,
          reactions: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 50,
  });
}

export async function getPostById(postId: string, userId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
      comments: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      },
      reactions: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!post) {
    return null;
  }

  // Check visibility
  if (post.visibility === "private" && post.authorId !== userId) {
    return null;
  }

  if (post.visibility === "followers") {
    const isFollowing = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: userId,
          followingId: post.authorId,
        },
      },
    });

    if (!isFollowing && post.authorId !== userId) {
      return null;
    }
  }

  return post;
}

export async function getUserFollowers(userId: string) {
  return prisma.follow.findMany({
    where: {
      followingId: userId,
    },
    include: {
      follower: {
        select: {
          id: true,
          name: true,
          image: true,
          bio: true,
        },
      },
    },
  });
}

export async function getUserFollowing(userId: string) {
  return prisma.follow.findMany({
    where: {
      followerId: userId,
    },
    include: {
      following: {
        select: {
          id: true,
          name: true,
          image: true,
          bio: true,
        },
      },
    },
  });
}

export async function isFollowing(followerId: string, followingId: string) {
  const follow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId,
        followingId,
      },
    },
  });

  return !!follow;
}
