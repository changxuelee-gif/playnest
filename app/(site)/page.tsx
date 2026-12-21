import type { Metadata } from "next";
import Link from "next/link";
import { Play, Flame, Star, Sparkles } from "lucide-react";
import { CoverArt } from "@/components/game/cover-art";
import { GameGrid } from "@/components/game/game-card";
import { SectionHeading } from "@/components/site/section-heading";
import { buttonClass } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  getCategoriesWithCount,
  getFeaturedGames,
  getLatestGames,
  getPopularGames,
} from "@/lib/games";
import { prisma } from "@/lib/db";
import { APP_URL, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/config";
import { formatNumber, splitTags } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME}｜免费网页小游戏在线玩，无需下载` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE_NAME}｜免费网页小游戏在线玩，无需下载`,
    description: SITE_DESCRIPTION,
    url: APP_URL,
    images: ["/og-default.png"],
  },
};

const FAQ = [
  {
    q: "PlayNest 游巢上的游戏是免费的吗？",
    a: "是。平台收录的网页小游戏均可免费在线游玩，无需下载客户端，也不需要注册即可试玩；注册账号后可以投稿、评分与收藏。",
  },
  {
    q: "玩游巢的游戏需要下载或安装吗？",
    a: "不需要。游戏以第三方网页形式通过 iframe 在浏览器中加载，玩家只需打开游戏详情页点击「立即游玩」。平台不托管游戏文件。",
  },
  {
    q: "开发者如何提交自己的网页游戏？",
    a: "注册邮箱账号后进入「投稿」页面，填写游戏名称、分类、说明、HTTPS 游戏网址、封面截图，并勾选版权授权声明后提交。管理员会实际试玩并做内容与安全审核。",
  },
  {
    q: "游戏审核标准是什么？",
    a: "四项必审：内容合规（无违法、色情、赌博或恶意内容）、截图与封面真实、版权授权声明成立、外链安全（无内网地址、无危险协议，通过嵌入检测）。审核通过后才会出现在公开列表与站点地图中。",
  },
  {
    q: "游戏无法加载或一直白屏怎么办？",
    a: "部分第三方游戏通过 X-Frame-Options 或 CSP 限制嵌入。遇到白屏可点击游戏舞台右上角的「新窗口打开」直接在原站游玩；若仍未解决，请通过举报入口反馈。",
  },
  {
    q: "发现侵权或违规内容如何处理？",
    a: "请通过游戏详情页的举报入口或邮件联系管理员，并提供权属证明与具体链接。核实后平台会隐藏评论、下架游戏并记录处理备注，流程详见「侵权处理」页面。",
  },
];

export default async function HomePage() {
  const [featured, latest, popular, categories, announcement] = await Promise.all([
    getFeaturedGames(5),
    getLatestGames(8),
    getPopularGames(5),
    getCategoriesWithCount(),
    prisma.setting.findUnique({ where: { key: "announcement" } }),
  ]);

  const heroGame = featured[0] ?? latest[0] ?? null;
  const secondaryFeatured = featured.slice(1, 4);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <div className="mx-auto w-full max-w-[1280px] px-4 pt-6 pb-10 sm:pt-8">
        {announcement?.value ? (
          <p className="mb-4 rounded-xl border border-brand/30 bg-brand/10 px-4 py-2.5 text-xs text-brand-soft sm:text-[13px]">
            {announcement.value}
          </p>
        ) : null}

        <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl lg:text-4xl">
          {SITE_TAGLINE}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted sm:text-[15px]">{SITE_DESCRIPTION}</p>

        <section aria-label="编辑推荐" className="mt-6 grid gap-4 lg:grid-cols-[1.55fr_1fr]">
          {heroGame ? (
            <article className="relative overflow-hidden rounded-[16px] border border-hair bg-panel">
              <div className="relative aspect-video w-full overflow-hidden">
                <CoverArt
                  title={heroGame.title}
                  coverUrl={heroGame.coverUrl}
                  priority
                  sizes="(max-width: 1024px) 100vw, 700px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-night via-night/55 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="brand">
                      <Sparkles className="h-3 w-3" aria-hidden />
                      编辑推荐
                    </Badge>
                    <Badge tone="aqua">{heroGame.categoryName}</Badge>
                  </div>
                  <h2 className="mt-2.5 text-xl font-black text-white sm:text-2xl">{heroGame.title}</h2>
                  <p className="mt-1 line-clamp-2 max-w-xl text-xs text-muted sm:text-[13px]">
                    {heroGame.summary || splitTags(heroGame.tags).join(" · ")}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <Link href={`/games/${heroGame.slug}`} className={buttonClass("primary", "md")}>
                      <Play className="h-4 w-4" fill="currentColor" aria-hidden />
                      立即游玩
                    </Link>
                    <span className="flex items-center gap-1 text-xs text-muted">
                      <Star className="h-3.5 w-3.5 text-warn" fill="currentColor" aria-hidden />
                      {heroGame.ratingCount > 0 ? heroGame.ratingAvg.toFixed(1) : "暂无评分"}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted">
                      <Flame className="h-3.5 w-3.5 text-danger" aria-hidden />
                      {formatNumber(heroGame.playCount)} 次游玩
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <div className="card-surface flex min-h-64 items-center justify-center p-8 text-center text-sm text-muted">
              暂无推荐游戏，管理员可在后台配置推荐位。
            </div>
          )}

          <aside className="card-surface p-4" aria-label="热门榜">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                <Flame className="h-4 w-4 text-danger" aria-hidden />
                热门榜
              </h2>
              <Link href="/rankings" className="text-xs text-muted hover:text-aqua">
                完整榜单
              </Link>
            </div>
            <ol className="space-y-1">
              {popular.map((game, index) => (
                <li key={game.id}>
                  <Link
                    href={`/games/${game.slug}`}
                    className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/5"
                  >
                    <span
                      className={`w-5 shrink-0 text-center text-sm font-black ${
                        index < 3 ? "text-brand-soft" : "text-muted/70"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="h-9 w-14 shrink-0 overflow-hidden rounded-md border border-white/5">
                      <CoverArt title={game.title} coverUrl={game.coverUrl} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-ink">{game.title}</span>
                      <span className="block truncate text-[11px] text-muted">
                        {game.categoryName} · {formatNumber(game.playCount)} 次
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
              {popular.length === 0 ? <li className="px-2 py-6 text-xs text-muted">暂无数据</li> : null}
            </ol>
          </aside>
        </section>

        <nav aria-label="游戏分类" className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
          <Link
            href="/games"
            className="shrink-0 rounded-full border border-hair bg-panel px-3.5 py-1.5 text-xs text-ink hover:border-brand/60"
          >
            全部游戏
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="shrink-0 rounded-full border border-hair bg-panel px-3.5 py-1.5 text-xs text-muted hover:border-brand/60 hover:text-ink"
            >
              {category.icon ? <span className="mr-1">{category.icon}</span> : null}
              {category.name}
              <span className="ml-1 text-[10px] text-muted/70">{category.gameCount}</span>
            </Link>
          ))}
        </nav>

        {secondaryFeatured.length > 0 ? (
          <section className="mt-8" aria-labelledby="featured-heading">
            <SectionHeading
              id="featured-heading"
              title="编辑精选"
              subtitle="由管理员人工试玩后推荐"
              href="/games?sort=popular"
            />
            <GameGrid games={secondaryFeatured} />
          </section>
        ) : null}

        <section className="mt-10" aria-labelledby="latest-heading">
          <SectionHeading
            id="latest-heading"
            title="最新上架"
            subtitle="刚刚通过审核的网页小游戏"
            href="/games"
          />
          {latest.length > 0 ? (
            <GameGrid games={latest} />
          ) : (
            <div className="card-surface px-6 py-12 text-center text-sm text-muted">
              还没有上架的游戏，欢迎开发者
              <Link href="/account/submissions/new" className="mx-1 text-aqua hover:underline">
                提交第一款
              </Link>
              。
            </div>
          )}
        </section>

        <section className="mt-10" aria-labelledby="faq-heading">
          <SectionHeading id="faq-heading" title="常见问题" subtitle="关于游玩、投稿与审核" />
          <div className="grid gap-3 md:grid-cols-2">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-[16px] border border-hair bg-panel/70 px-4 py-3"
              >
                <summary className="cursor-pointer list-none text-sm font-medium text-ink marker:hidden">
                  {item.q}
                </summary>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">
            想了解完整的收录标准？
            <Link href="/about" className="mx-1 text-aqua hover:underline">
              查看收录说明与编辑政策
            </Link>
            。
          </p>
        </section>
      </div>
    </>
  );
}
