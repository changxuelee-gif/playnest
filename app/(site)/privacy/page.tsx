import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/config";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "隐私政策",
  description: `${SITE_NAME} 隐私政策：收集的数据、使用目的、保存期限与用户权利。`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <article className="prose-legal mx-auto w-full max-w-[760px] px-4 py-8">
      <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">隐私政策</h1>
      <p className="mt-2 text-xs text-muted">生效日期：{formatDate(new Date())}</p>

      <h2>一、我们收集的信息</h2>
      <ul>
        <li>
          <strong className="text-ink">账号信息</strong>：邮箱、昵称、密码哈希（bcrypt，不可逆）。
        </li>
        <li>
          <strong className="text-ink">投稿信息</strong>：游戏名称、说明、网址、封面截图、来源与开发商。
        </li>
        <li>
          <strong className="text-ink">互动信息</strong>：评分、收藏、评论、举报内容。
        </li>
        <li>
          <strong className="text-ink">匿名标识</strong>：为游客评分/收藏去重，我们会写入一个随机 Cookie
          标识，并在数据库中以哈希形式保存，不含个人身份信息。
        </li>
        <li>
          <strong className="text-ink">统计信息</strong>：游玩与浏览事件按「游戏 + 日期 +
          会话哈希」聚合，不保存 IP 原文，用于排行榜与后台趋势。
        </li>
      </ul>

      <h2>二、使用目的</h2>
      <ul>
        <li>提供登录、投稿、审核、游玩、评分收藏与评论功能。</li>
        <li>安全防护：限流、异常检测、举报处理与审计日志。</li>
        <li>统计真实热度，生成日/周/总排行榜。</li>
      </ul>

      <h2>三、Cookie 说明</h2>
      <ul>
        <li>
          <code>pn_session</code>：登录会话，HttpOnly、SameSite=Lax，生产环境启用 Secure。
        </li>
        <li>
          <code>pn_anon</code>：游客匿名标识，用于收藏与评分去重，有效期一年。
        </li>
      </ul>
      <p>站内第三方游戏运行在沙箱 iframe 中，平台不向其传递平台 Cookie，并设置 no-referrer。</p>

      <h2>四、保存与安全</h2>
      <ul>
        <li>数据保存在自托管 SQLite 数据库中，仅管理员可访问后台。</li>
        <li>密码使用 bcrypt 加盐哈希，绝不明文存储。</li>
        <li>账号停用后内容保留（标注作者昵称），不物理删除历史投稿记录。</li>
      </ul>

      <h2>五、你的权利</h2>
      <p>
        你可以请求查询、更正或删除账号与相关数据，或撤回投稿。请联系
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>，我们会在合理期限内处理。
      </p>

      <h2>六、未成年人</h2>
      <p>本站不面向 14 岁以下儿童提供注册服务。如发现相关数据，请联系我们删除。</p>

      <p className="mt-8 text-xs">
        相关页面：<Link href="/terms">用户协议</Link> · <Link href="/dmca">侵权处理</Link>
      </p>
    </article>
  );
}
