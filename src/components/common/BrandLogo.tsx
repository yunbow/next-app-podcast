import Image from "next/image";
import { cn } from "@/lib/utils";

export const BRAND_ICON_SRC = "/brand/rss-wave-player.png";

type BrandLogoProps = {
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  size?: number;
};

export function BrandLogo({
  className,
  imageClassName,
  priority = false,
  size = 32,
}: BrandLogoProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 overflow-hidden rounded-lg",
        className
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Image
        src={BRAND_ICON_SRC}
        alt=""
        fill
        priority={priority}
        sizes={`${size}px`}
        className={cn("object-cover", imageClassName)}
      />
    </span>
  );
}
