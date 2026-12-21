import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Info, ShieldAlert, Calendar, Gamepad2, ExternalLink } from "lucide-react";
import { PlayStage } from "@/components/game/play-stage";
import { RatingWidget } from "@/components/game/rating-widget";
import { FavoriteButton } from "@/components/game/favorite-button";
import { CommentForm } from "@/components/game/comment-form";
import { ReportDialog } from "@/components/game/report-dialog";
import { GameCard } from "@/components/game/game-card";
import { CoverArt } from "@/components/game/cover-art";
import { Badge, EmbedBadge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import {
  getApprovedGameBySlug,
  getRatingMap,
  getRelatedGames,
  type GameCardData,
} from "@/lib/games";
import { prisma } from "@/lib/db";
import { peekActor } from "@/lib/auth/anon";
import { APP_URL, SITE_NAME } from "@/lib/config";
import { isPlayableUrl } from "@/lib/security/url";
import { formatDate, formatNumber, parseJsonArray, splitTags } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = { slug: string };
type Search = { cpage?: string };

const COMMENT_PAGE_SIZE = 6;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const game = await getApprovedGameBySlug(slug);
  if (!game) return { title: "游戏未找到", robots: { index: false } };

  const description =
    game.summary ||
    `${game.title}是一款${game.category.name}类网页小游戏，无需下载即可在浏览器中直接游玩。`;
  const image = game.coverUrl || "/og-default.png";

  return {
    title: { absolute: `${game.title}在线玩_${game.category.name}小游戏 - ${SITE_NAME}` },
    description: description.slice(0, 150),
    keywords: [game.title, `${game.category.name}小游戏`, "网页小游戏在线玩", ...splitTags(game.tags)],
    alternates: { canonical: `/games/${game.slug}` },
    openGraph: {
      type: "article",
      title: `${game.title}在线玩_${game.category.name}小游戏`,
      description: description.slice(0, 150),
      url: `${APP_URL}/games/${game.slug}`,
      images: [{ url: image, width: 1200, height: 630, alt: game.title }],
      publishedTime: game.publishedAt?.toISOString(),
      modifiedTime: game.updatedAt.toISOString(),
    },
    twitter: {
      card: "summary_large_image",
      title: `${game.title}在线玩`,
      description: description.slice(0, 150),
      images: [image],
    },
  };
}

export default async function GameDetailPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Search>;
}) {
  const { slug } = await params;
  const { cpage } = await searchParams;

  const game = await getApprovedGameBySlug(slug);
  if (!game) notFound();

  const actor = await peekActor();
  const commentPage = Math.max(1, Number(cpage || "1") || 1);

  const [ratingMap, related, myReview, favorite, comments, commentCount] = await Promise.all([
    getRatingMap([game.id]),
    getRelatedGames(game, 4),
    prisma.review.findFirst({
      where: {
        gameId: game.id,
        ...(actor.userId ? { userId: actor.userId } : { anonymousKey: actor.anonymousKey ?? "__none__" }),
      },
      select: { score: true },
    }),
    prisma.favorite.findFirst({
      where: {
        gameId: game.id,
        ...(actor.userId ? { userId: actor.userId } : { anonymousKey: actor.anonymousKey ?? "__none__" }),
      },
      select: { id: true },
    }),
    prisma.comment.findMany({
      where: { gameId: game.id, status: "visible" },
      orderBy: { createdAt: "desc" },
      skip: (commentPage - 1) * COMMENT_PAGE_SIZE,
      take: COMMENT_PAGE_SIZE,
      include: { user: { select: { displayName: true } } },
    }),
    prisma.comment.count({ where: { gameId: game.id, status: "visible" } }),
  ]);

  const stat = ratingMap.get(game.id) ?? { avg: 0, count: 0 };
  const screenshots = parseJsonArray(game.screenshotUrls);
  const tags = splitTags(game.tags);
  const playable = isPlayableUrl(game.playUrl);
  const commentPages = Math.max(1, Math.ceil(commentCount / COMMENT_PAGE_SIZE));

  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: game.title,
    description: game.summary || `${game.title}是一款${game.category.name}类网页小游戏。`,
    url: `${APP_URL}/games/${game.slug}`,
    image: game.coverUrl ? [game.coverUrl] : [`${APP_URL}/og-default.png`],
    applicationCategory: "GameApplication",
    operatingSystem: "Web Browser",
    offers: { "@type": "Offer", price: "0", priceCurrency: "CNY" },
    ...(stat.count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: stat.avg.toFixed(1),
            ratingCount: stat.count,
            bestRating: "5",
            worstRating: "1",
          },
        }
      : {}),
    ...(game.developer ? { author: { "@type": "Organization", name: game.developer } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="mx-auto w-full max-w-[1280px] px-4 py-5 sm:py-7">
        <nav aria-label="面包屑" className="mb-3 flex flex-wrap items-center gap-1 text-[11px] text-muted">
          <Link href="/" className="hover:text-ink">
            首页
          </Link>
          <ChevronRight className="h-3 w-3" aria-hidden />
          <Link href="/games" className="hover:text-ink">
            游戏库
          </Link>
          <ChevronRight className="h-3 w-3" aria-hidden />
          <Link href={`/categories/${game.category.slug}`} className="hover:text-ink">
            {game.category.name}
          </Link>
          <ChevronRight className="h-3 w-3" aria-hidden />
          <span className="text-ink">{game.title}</span>
        </nav>

        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-black tracking-tight text-ink sm:text-2xl lg:text-3xl">
              {game.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
              <Badge tone="brand">{game.category.name}</Badge>
              {tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/games?q=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-hair px-2 py-0.5 hover:border-brand/60 hover:text-ink"
                >
                  #{tag}
                </Link>
              ))}
              <span className="flex items-center gap-1">
                <Gamepad2 className="h-3.5 w-3.5" aria-hidden />
                {formatNumber(game.playCount)} 次游玩
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" aria-hidden />
                更新于 {formatDate(game.updatedAt)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <FavoriteButton gameId={game.id} initial={Boolean(favorite)} />
            <ReportDialog targetType="game" targetId={game.id} label="举报游戏" />
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            {playable ? (
              <PlayStage url={game.playUrl} title={game.title} slug={game.slug} />
            ) : (
              <div className="card-surface flex flex-col items-center gap-2 px-6 py-14 text-center">
                <ShieldAlert className="h-6 w-6 text-warn" aria-hidden />
                <p className="text-sm font-medium text-ink">该游戏的外链未通过安全校验</p>
                <p className="max-w-md text-xs text-muted">
                  平台已阻断可能指向内网或危险协议的地址，请联系管理员重新审核。
                </p>
              </div>
            )}

            <section className="mt-5" aria-labelledby="intro-heading">
              <h2 id="intro-heading" className="mb-2 text-base font-bold text-ink">
                游戏简介
              </h2>
              <div className="card-surface p-4">
                <p className="text-sm leading-relaxed whitespace-pre-line text-muted">
                  {game.description || game.summary || "开发者暂未提供详细说明。"}
                </p>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-hair pt-3 text-[11px] sm:grid-cols-3">
                  <div>
                    <dt className="text-muted">开发商</dt>
                    <dd className="mt-0.5 text-ink">{game.developer || "未提供"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">版本</dt>
                    <dd className="mt-0.5 text-ink">{game.version || "未标注"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">发布时间</dt>
                    <dd className="mt-0.5 text-ink">{formatDate(game.publishedAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">游戏类型</dt>
                    <dd className="mt-0.5 text-ink">{game.category.name}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">来源</dt>
                    <dd className="mt-0.5 truncate text-ink">
                      {game.sourceName || new URL(game.playUrl).hostname}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">投稿者</dt>
                    <dd className="mt-0.5 text-ink">{game.author.displayName}</dd>
                  </div>
                </dl>
              </div>
            </section>

            {screenshots.length > 0 ? (
              <section className="mt-5" aria-labelledby="shots-heading">
                <h2 id="shots-heading" className="mb-2 text-base font-bold text-ink">
                  游戏截图
                </h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {screenshots.map((src) => (
                    <a
                      key={src}
                      href={src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block aspect-video overflow-hidden rounded-xl border border-hair"
                    >
                      <img
                        src={src}
                        alt={`${game.title} 截图`}
                        width={640}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="mt-6" aria-labelledby="comments-heading">
              <h2 id="comments-heading" className="mb-2 text-base font-bold text-ink">
                玩家评论
                <span className="ml-1.5 text-xs font-normal text-muted">（{commentCount}）</span>
              </h2>
              <CommentForm
                gameId={game.id}
                defaultName={actor.user?.displayName ?? "游客"}
                isLoggedIn={Boolean(actor.user)}
              />

              <ul className="mt-3 space-y-2.5">
                {comments.map((comment) => (
                  <li key={comment.id} className="card-surface p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex items-center gap-2 text-xs text-ink">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/25 text-[10px] font-bold text-brand-soft">
                          {(comment.user?.displayName ?? comment.anonymousName).slice(0, 1)}
                        </span>
                        {comment.user?.displayName ?? comment.anonymousName}
                        <span className="text-muted">{formatDate(comment.createdAt)}</span>
                      </p>
                      <ReportDialog
                        targetType="comment"
                        targetId={comment.id}
                        label="举报"
                        compact
                      />
                    </div>
                    <p className="mt-2 text-[13px] leading-relaxed whitespace-pre-line text-muted">
                      {comment.content}
                    </p>
                  </li>
                ))}
                {comments.length === 0 ? (
                  <li className="card-surface px-4 py-8 text-center text-xs text-muted">
                    还没有评论，来做第一个分享体验的玩家吧。
                  </li>
                ) : null}
              </ul>

              {commentPages > 1 ? (
                <Pagination
                  page={commentPage}
                  pages={commentPages}
                  buildHref={(next) =>
                    next > 1 ? `/games/${game.slug}?cpage=${next}#comments-heading` : `/games/${game.slug}`
                  }
                />
              ) : null}
            </section>
          </div>

          <aside className="space-y-4">
            <div className="card-surface overflow-hidden">
              <div className="aspect-video w-full overflow-hidden border-b border-hair">
                <CoverArt title={game.title} coverUrl={game.coverUrl} sizes="320px" />
              </div>
              <div className="p-4">
                <p className="text-xs text-muted">试玩提示</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  游戏运行于第三方站点，移动端兼容性由该游戏自行决定。若无法加载，请点击舞台右上角
                  <span className="mx-1 rounded bg-white/10 px-1 text-ink">新窗口打开</span>
                  直接游玩。
                </p>
                <a
                  href={game.playUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-aqua hover:underline"
                >
                  直接打开原始游戏页面
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              </div>
            </div>

            <RatingWidget
              gameId={game.id}
              avg={stat.avg}
              count={stat.count}
              myScore={myReview?.score ?? null}
            />

            <div className="card-surface p-4">
              <h2 className="text-sm font-semibold text-ink">来源与合规</h2>
              <dl className="mt-2.5 space-y-2 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted">嵌入检测</dt>
                  <dd>
                    <EmbedBadge status={game.embedStatus} />
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted">检测时间</dt>
                  <dd className="text-ink">{formatDate(game.embedCheckedAt)}</dd>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <dt className="shrink-0 text-muted">来源站点</dt>
                  <dd className="truncate text-ink">
                    {game.sourceUrl ? (
                      <a
                        href={game.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="hover:text-aqua"
                      >
                        {new URL(game.sourceUrl).hostname}
                      </a>
                    ) : (
                      new URL(game.playUrl).hostname
                    )}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 flex items-start gap-1.5 border-t border-hair pt-2.5 text-[10px] leading-relaxed text-muted">
                <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
                第三方游戏版权归原作者所有。平台仅提供索引与试玩入口，如认为侵权请通过
                <Link href="/dmca" className="mx-1 text-aqua hover:underline">
                  侵权处理
                </Link>
                流程反馈。
              </p>
            </div>

            {related.length > 0 ? (
              <section aria-labelledby="related-heading">
                <h2 id="related-heading" className="mb-2 text-sm font-semibold text-ink">
                  相关推荐
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {related.map((item: GameCardData) => (
                    <GameCard key={item.id} game={item} />
                  ))}
                </div>
              </section>
            ) : null}
          </aside>
        </div>
      </div>
    </>
  );
}
