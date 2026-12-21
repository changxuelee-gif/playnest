import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/config";
import { prisma } from "@/lib/db";
import { ReportDialog } from "@/components/game/report-dialog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "侵权处理",
  description: `${SITE_NAME} 版权与侵权投诉处理流程，包含通知要求、处理时限与反通知说明。`,
  alternates: { canonical: "/dmca" },
};

export default async function DmcaPage() {
  const recent = await prisma.game.findFirst({
    where: { status: "approved" },
    orderBy: { publishedAt: "desc" },
    select: { id: true },
  });

  return (
    <article className="prose-legal mx-auto w-full max-w-[760px] px-4 py-8">
      <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">侵权处理</h1>
      <p className="mt-2 text-xs text-muted">
        平台尊重知识产权。若你认为站内收录的游戏或评论侵犯你的合法权益，可按以下流程通知我们。
      </p>

      <h2>一、通知内容要求</h2>
      <ul>
        <li>权利人的姓名/名称、联系方式（邮箱、电话）。</li>
        <li>被指侵权内容的具体链接（游戏详情页 URL 或评论所在页面）。</li>
        <li>权属证明：著作权登记、授权文件、商标注册证或其他可证明权属的材料。</li>
        <li>侵权说明：为何认为该内容未经授权使用。</li>
        <li>声明：通知内容真实，愿意承担因虚假通知产生的责任。</li>
      </ul>

      <h2>二、处理流程与时限</h2>
      <ol className="list-decimal pl-5">
        <li>收到有效通知后 1–3 个工作日内完成初步核实。</li>
        <li>核实成立：立即下架相关游戏或隐藏相关评论，并在后台记录处理备注与审计日志。</li>
        <li>核实存疑：通知投稿者补充授权材料，期间可先行临时下架。</li>
        <li>处理完成后通过邮件回复处理结果。</li>
      </ol>

      <h2>三、反通知</h2>
      <p>
        投稿者如认为下架有误，可提交反通知并提供合法授权或原创证明。平台核实后可恢复展示，并将反通知转达投诉方。
      </p>

      <h2>四、提交方式</h2>
      <p>
        邮件：
        <a href={`mailto:${CONTACT_EMAIL}?subject=侵权投诉`}>{CONTACT_EMAIL}</a>（标题请注明「侵权投诉」）。
        也可在具体游戏页使用举报入口，选择「侵犯版权或商标」并填写说明。
      </p>

      <h2>五、站内举报入口</h2>
      <p>
        举报会进入后台处理队列，状态为「待处理 → 已处理 / 已忽略」，处理人需填写备注。恶意举报可能影响账号使用。
      </p>
      <div className="mt-3 not-prose">
        {recent ? (
          <div className="rounded-xl border border-hair bg-panel px-4 py-3 text-xs text-muted">
            需要立即举报某个游戏？请进入对应游戏详情页点击「举报游戏」，或
            <ReportDialog targetType="game" targetId={recent.id} label="在此快速举报最近上架的游戏" />
            。
          </div>
        ) : null}
      </div>

      <p className="mt-8 text-xs">
        相关页面：<Link href="/terms">用户协议</Link> · <Link href="/privacy">隐私政策</Link> ·{" "}
        <Link href="/about">收录说明</Link>
      </p>
    </article>
  );
}
