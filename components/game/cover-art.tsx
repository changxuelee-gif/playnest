import { cn, hashSeed } from "@/lib/utils";

const PALETTES: Array<[string, string, string]> = [
  ["#2A1B54", "#7C5CFC", "#22D3EE"],
  ["#0F2A3D", "#22D3EE", "#34D399"],
  ["#3A1C2E", "#FB7185", "#FBBF24"],
  ["#1B2140", "#7C5CFC", "#FBBF24"],
  ["#102A24", "#34D399", "#22D3EE"],
  ["#2B1A3D", "#A78BFA", "#FB7185"],
];

export function CoverArt({
  title,
  coverUrl,
  className,
  sizes = "(max-width: 768px) 100vw, 360px",
  priority = false,
}: {
  title: string;
  coverUrl?: string | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (coverUrl) {
    return (
      <img
        src={coverUrl}
        alt={`${title} 封面`}
        width={640}
        height={360}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  const seed = hashSeed(title || "playnest");
  const [bg, c1, c2] = PALETTES[seed % PALETTES.length];
  const angle = (seed % 40) + 120;
  const initial = (title || "游").trim().slice(0, 1);

  return (
    <div
      aria-label={`${title} 封面`}
      role="img"
      className={cn("relative h-full w-full overflow-hidden", className)}
      style={{
        background: `linear-gradient(${angle}deg, ${bg} 0%, ${bg} 55%, ${c1}33 100%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background: `radial-gradient(120% 90% at 10% 0%, ${c1}55 0%, transparent 55%), radial-gradient(80% 70% at 100% 100%, ${c2}44 0%, transparent 60%)`,
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className="text-[clamp(2.5rem,14vw,4.5rem)] font-black leading-none tracking-tighter text-white/85"
          style={{ textShadow: `0 8px 32px ${c1}88` }}
        >
          {initial}
        </span>
      </div>
      <div
        className="absolute -right-6 -bottom-8 h-24 w-24 rounded-full blur-2xl"
        style={{ background: c2, opacity: 0.35 }}
      />
    </div>
  );
}
