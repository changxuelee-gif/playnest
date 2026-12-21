import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/config";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "用户协议",
  description: `${SITE_NAME} 用户协议：账号规则、投稿授权、内容规范与责任边界。`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <article className="prose-legal mx-auto w-full max-w-[760px] px-4 py-8">
      <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">用户协议</h1>
      <p className="mt-2 text-xs text-muted">生效日期：{formatDate(new Date())}</p>

      <h2>一、协议范围</h2>
      <p>
        本协议是你与 {SITE_NAME}{" "}
        之间关于使用本站点服务（浏览、游玩、评分、收藏、评论、投稿）的约定。使用本站即视为同意本协议。
      </p>

      <h2>二、账号</h2>
      <ul>
        <li>注册需提供真实可用的邮箱，并对账号下的全部行为负责。</li>
        <li>不得转让、出租账号，不得使用自动化手段批量注册或提交内容。</li>
        <li>平台可对违规账号采取禁用、撤销管理员权限等处理。</li>
      </ul>

      <h2>三、投稿与授权</h2>
      <ul>
        <li>投稿者须保证其为游戏作者或已取得著作权人授权，并对提交内容负责。</li>
        <li>投稿者授予平台非独占、免费的展示权，用于在本站展示名称、说明、封面与试玩入口。</li>
        <li>平台不托管游戏文件；第三方游戏版权归原作者所有。</li>
        <li>平台有权拒绝、下架不符合收录标准的游戏，并保留驳回原因记录。</li>
      </ul>

      <h2>四、用户内容规范</h2>
      <ul>
        <li>禁止发布违法、色情、赌博、暴力、仇恨、广告引流或侵犯他人权利的内容。</li>
        <li>评论发布后公开展示，平台可对违规评论隐藏或删除，并处理相关举报。</li>
        <li>禁止通过刷新、脚本等方式刷游玩量或评分。</li>
      </ul>

      <h2>五、第三方内容与免责</h2>
      <p>
        站内游戏通过 iframe 从第三方站点加载。平台无法控制第三方内容、可用性与安全性，
        不保证所有游戏可嵌入或在不同设备上正常运行。请在第三方页面注意账号与支付安全。
      </p>

      <h2>六、协议变更与联系</h2>
      <p>
        平台可能更新本协议并在本页公示。继续使用即视为接受更新后的条款。疑问请联系
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>。
      </p>

      <p className="mt-8 text-xs">
        相关页面：<Link href="/privacy">隐私政策</Link> · <Link href="/dmca">侵权处理</Link> ·{" "}
        <Link href="/about">收录说明</Link>
      </p>
    </article>
  );
}
