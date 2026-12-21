import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/config";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "收录说明与编辑政策",
  description:
    "PlayNest 游巢的收录范围、四项审核流程、投稿材料要求与编辑政策，开发者可据此提交网页小游戏。",
  alternates: { canonical: "/about" },
  openGraph: { title: `收录说明与编辑政策 - ${SITE_NAME}`, images: ["/og-default.png"] },
};

const faq = [
  {
    q: "游巢收录哪些类型的游戏？",
    a: "收录可直接在浏览器中运行的第三方网页小游戏（H5 / WebGL / iframe 可嵌入），涵盖益智、动作、休闲、策略、独立创意等类型。不收录需要下载安装的客户端游戏。",
  },
  {
    q: "审核流程有几步？",
    a: "投稿提交后经过 URL 安全检测与嵌入检测，然后进入人工审核四项确认：内容合规、截图与封面真实、版权授权成立、外链安全。管理员会实际试玩后给出通过或驳回结论。",
  },
  {
    q: "投稿需要准备哪些材料？",
    a: "游戏名称、分类、简介与详细说明、HTTPS 游戏网址、封面图（16:9 最佳）、可选截图、开发商与版本信息，以及版权授权声明。",
  },
  {
    q: "为什么有些游戏无法在站内直接玩？",
    a: "部分站点通过 X-Frame-Options 或 CSP frame-ancestors 禁止被第三方嵌入。平台尊重站点设置，提供「新窗口打开」入口跳转到原始页面游玩。",
  },
];

export default function AboutPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article className="prose-legal mx-auto w-full max-w-[760px] px-4 py-8">
        <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">收录说明与编辑政策</h1>
        <p className="mt-2 text-xs text-muted">内容更新日期：{formatDate(new Date())}</p>

        <p className="mt-5">
          {SITE_NAME}
          是一个人工审核的网页小游戏聚合与投稿平台。玩家无需下载即可在浏览器中游玩；开发者可以提交自有或已获授权的网页游戏。
          平台不托管游戏文件，不抓取或复制第三方资源，仅提供索引、说明与试玩入口。
        </p>

        <h2>一、收录范围</h2>
        <ul>
          <li>可通过 HTTPS 公开访问的网页游戏，能在 iframe 中加载或允许新窗口打开。</li>
          <li>不收录违法、色情、赌博、暴力诱导、恶意代码或侵犯他人权利的内容。</li>
          <li>不收录需要账号交易、诱导付费或强制下载的页面。</li>
        </ul>

        <h2>二、投稿材料</h2>
        <ul>
          <li>游戏名称、分类、一句话简介与详细说明。</li>
          <li>游戏网址（必须为 http/https，生产环境要求 HTTPS，禁止内网地址）。</li>
          <li>封面图（PNG/JPEG/WEBP，≤5MB）与可选截图，或填写图片 URL。</li>
          <li>来源名称、来源主页、开发商、版本号。</li>
          <li>勾选版权授权声明：本人为作者或已获得著作权人明确授权。</li>
        </ul>

        <h2>三、四项审核清单</h2>
        <ol className="list-decimal pl-5">
          <li>
            <strong className="text-ink">内容合规</strong>：无违法、色情、赌博、仇恨或恶意诱导内容。
          </li>
          <li>
            <strong className="text-ink">截图真实</strong>：封面与截图与游戏实际画面一致，不含夸大宣传。
          </li>
          <li>
            <strong className="text-ink">版权成立</strong>：投稿者拥有授权，来源可追溯。
          </li>
          <li>
            <strong className="text-ink">外链安全</strong>：通过 URL 校验与嵌入检测，无危险协议或内网指向。
          </li>
        </ol>
        <p>
          审核不通过会给出具体驳回原因，作者可在「我的投稿」中修改后重新提交。已上架游戏如被发现违规，将被下架并记录处理备注。
        </p>

        <h2>四、内容维护</h2>
        <ul>
          <li>游戏页展示发布与更新时间、开发商与来源域名，便于追溯。</li>
          <li>推荐位由管理员人工配置，不参与付费排序。</li>
          <li>统计数据来自真实游玩记录（同一访客同一天只计一次），不虚构数量或评分。</li>
        </ul>

        <h2>五、联系方式</h2>
        <p>
          投稿与收录问题：
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>；侵权投诉请见
          <Link href="/dmca">侵权处理</Link>。
        </p>

        <h2>常见问题</h2>
        {faq.map((item) => (
          <div key={item.q}>
            <h3>{item.q}</h3>
            <p>{item.a}</p>
          </div>
        ))}

        <p className="mt-8 text-xs">
          相关页面：<Link href="/terms">用户协议</Link> · <Link href="/privacy">隐私政策</Link> ·{" "}
          <Link href="/dmca">侵权处理</Link> ·{" "}
          <Link href="/account/submissions/new">提交游戏</Link>
        </p>
      </article>
    </>
  );
}
