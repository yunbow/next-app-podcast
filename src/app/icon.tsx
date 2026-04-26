import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 1254, height: 1254 };
export const contentType = "image/png";

export default async function Icon() {
  const icon = await readFile(
    join(process.cwd(), "public/brand/rss-wave-player.png")
  );

  return new Response(icon, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, immutable, max-age=31536000",
    },
  });
}
