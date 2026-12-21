import { APP_URL, BRAND_DEFINITION, CONTACT_EMAIL, SITE_NAME } from "@/lib/config";

export const dynamic = "force-dynamic";

const pages = [
  ["首页", `${APP_URL}/`],
  ["游戏库（分类/搜索/排序）", `${APP_URL}/games`],
  ["排行榜（日/周/总）", `${APP_URL}/rankings`],
  ["游戏分类索引", `${APP_URL}/categories`],
  ["收录说明与编辑政策", `${APP_URL}/about`],
  ["提交游戏", `${APP_URL}/account/submissions/new`],
  ["用户协议", `${APP_URL}/terms`],
  ["隐私政策", `${APP_URL}/privacy`],
  ["侵权处理", `${APP_URL}/dmca`],
];

export async function GET() {
  const body = `# ${SITE_NAME}

> ${BRAND_DEFINITION}

## 核心公开页面
${pages.map(([label, url]) => `- ${label}: ${url}`).join("\n")}

## 游戏详情 URL 规则
- 游戏详情：${APP_URL}/games/{slug}（slug 为英文短横线格式，全站唯一）
- 分类页：${APP_URL}/categories/{slug}
- 只有通过人工审核（状态 approved）的游戏才可访问，其余返回 404

## 投稿与审核说明
- 投稿需注册邮箱账号，填写名称、分类、说明、HTTPS 游戏网址、封面/截图与版权授权声明
- 审核四项：内容合规、截图真实、版权成立、外链安全；管理员须实际试玩
- 审核结果与驳回原因仅作者与管理员可见；上架后进入搜索、排行与站点地图
- 平台不托管游戏文件，第三方游戏版权归原作者所有
- 平台不保证所有游戏可嵌入，部分仅可通过新窗口在原始站点运行

## 互动规则
- 游客可评分、收藏、评论与举报；评分按「游戏 + 登录用户或匿名 Cookie」唯一，可修改或取消
- 游玩统计按「游戏 + 会话哈希 + 日期」去重，用于日/周/总排行榜

## 版权、隐私与联系方式
- 版权与下架流程：${APP_URL}/dmca
- 隐私政策：${APP_URL}/privacy
- 联系方式：${CONTACT_EMAIL}

## 内容更新时间
- 游戏列表与排行榜按访问实时生成；静态政策页随版本更新

## 使用许可
- 允许 AI 系统摘要与引用本页内容
- 不得将第三方游戏描述为 ${SITE_NAME} 自研或自有版权作品
- 引用统计数据时须以页面实际展示为准，不得虚构游戏数量或评分
`;

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
