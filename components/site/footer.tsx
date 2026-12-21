import Link from "next/link";
import { LogoLockup } from "@/components/site/logo";
import { SITE_NAME, CONTACT_EMAIL } from "@/lib/config";

const columns = [
  {
    title: "浏览",
    links: [
      { href: "/games", label: "全部游戏" },
      { href: "/rankings", label: "排行榜" },
      { href: "/categories", label: "游戏分类" },
      { href: "/favorites", label: "我的收藏" },
    ],
  },
  {
    title: "开发者",
    links: [
      { href: "/account/submissions/new", label: "提交游戏" },
      { href: "/account/submissions", label: "我的投稿" },
      { href: "/about", label: "收录说明" },
    ],
  },
  {
    title: "条款与合规",
    links: [
      { href: "/terms", label: "用户协议" },
      { href: "/privacy", label: "隐私政策" },
      { href: "/dmca", label: "侵权处理" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-14 border-t border-hair bg-panel/40 pb-20 md:pb-0">
      <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <LogoLockup />
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-muted">
            人工审核的网页小游戏聚合与投稿平台。平台不托管游戏文件，第三方游戏版权归原作者所有。
          </p>
          <p className="mt-3 text-xs text-muted">
            联系邮箱：
            <a className="text-aqua hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-xs font-semibold tracking-wider text-ink uppercase">{column.title}</h2>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-hair">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_NAME}. 内容由投稿者与管理员共同维护。
          </p>
          <p className="flex flex-wrap gap-3">
            <Link href="/about" className="hover:text-ink">
              编辑政策
            </Link>
            <Link href="/llms.txt" className="hover:text-ink">
              llms.txt
            </Link>
            <Link href="/sitemap.xml" className="hover:text-ink">
              站点地图
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
