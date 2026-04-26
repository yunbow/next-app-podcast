import Parser from "rss-parser";

interface FeedEpisode {
  title: string;
  description: string | null;
  audioUrl: string;
  duration: number | null;
  pubDate: Date;
  imageUrl: string | null;
  episodeNumber: number | null;
  seasonNumber: number | null;
}

interface FeedData {
  title: string;
  description: string | null;
  author: string | null;
  imageUrl: string | null;
  website: string | null;
  language: string | null;
  episodes: FeedEpisode[];
}

type FeedExtras = {
  "itunes:author"?: string;
  "itunes:image"?: { href?: string };
  language?: string;
  creator?: string;
};

type ItemExtras = {
  "itunes:duration"?: string;
  "itunes:image"?: { href?: string };
  "itunes:episode"?: string;
  "itunes:season"?: string;
  enclosure?: { url?: string; type?: string; length?: string };
};

const parser = new Parser<FeedExtras, ItemExtras>({
  customFields: {
    feed: ["itunes:author", "itunes:image", "language"],
    item: [
      "itunes:duration",
      "itunes:image",
      "itunes:episode",
      "itunes:season",
      "enclosure",
    ],
  },
});

function parseDuration(duration: string | undefined): number | null {
  if (!duration) return null;

  // Handle HH:MM:SS or MM:SS format
  const parts = duration.split(":").map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  } else if (parts.length === 1) {
    return parts[0];
  }

  return null;
}

export async function parsePodcastFeed(rssUrl: string): Promise<FeedData> {
  try {
    const feed = await parser.parseURL(rssUrl);

    const episodes: FeedEpisode[] = (feed.items || [])
      .slice(0, 50) // Limit to 50 most recent episodes
      .map((item) => {
        const audioUrl = item.enclosure?.url ?? item.link ?? "";

        if (!audioUrl) {
          return null;
        }

        return {
          title: item.title ?? "Untitled Episode",
          description: item.contentSnippet ?? item.content ?? null,
          audioUrl,
          duration: parseDuration(item["itunes:duration"]),
          pubDate: item.pubDate ? new Date(item.pubDate) : new Date(),
          imageUrl: item["itunes:image"]?.href ?? null,
          episodeNumber: item["itunes:episode"] ? parseInt(item["itunes:episode"]) : null,
          seasonNumber: item["itunes:season"] ? parseInt(item["itunes:season"]) : null,
        };
      })
      .filter((ep): ep is FeedEpisode => ep !== null);

    return {
      title: feed.title ?? "Untitled Podcast",
      description: feed.description ?? null,
      author: feed["itunes:author"] ?? feed.creator ?? null,
      imageUrl: feed["itunes:image"]?.href ?? feed.image?.url ?? null,
      website: feed.link ?? null,
      language: feed.language ?? null,
      episodes,
    };
  } catch (error) {
    console.error("RSS parse error:", error);
    throw new Error("RSSフィードの解析に失敗しました");
  }
}
