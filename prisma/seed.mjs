// PlayNest 游巢 —— 初始化种子数据
// 幂等：按 email / slug upsert，可重复执行。
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@playnest.local").toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "PlayNest@2024";
const ADMIN_NAME = process.env.ADMIN_NAME || "游巢管理员";

const DEMO_PASSWORD = "PlayNest@2024";

const CATEGORIES = [
  { name: "益智解谜", slug: "puzzle", icon: "🧩", description: "烧脑的谜题、逻辑与推理小游戏", sortOrder: 1 },
  { name: "动作冒险", slug: "action", icon: "⚔️", description: "即时反应、操作挑战与冒险闯关", sortOrder: 2 },
  { name: "休闲放松", slug: "casual", icon: "🍃", description: "碎片时间来一局，轻松无压力", sortOrder: 3 },
  { name: "策略模拟", slug: "strategy", icon: "♟️", description: "回合制、经营与战术决策", sortOrder: 4 },
  { name: "独立创意", slug: "indie", icon: "✨", description: "玩法实验与艺术表达驱动的独立作品", sortOrder: 5 },
];

const APP_BASE = process.env.APP_URL || "https://playnest.traesite.cn";

const GAMES = [
  {
    slug: "neon-snake",
    title: "霓虹贪吃蛇",
    summary: "经典贪吃蛇玩法，吃到光点变长，速度随分数提升，撞墙即结束。",
    description:
      "霓虹贪吃蛇是经典贪吃蛇的现代化重制：方向键控制蛇头转向，吃到青色光点得 10 分并变长，每吃一次移动速度会略微加快，撞到墙壁或咬到自己即游戏结束。\n\n支持键盘方向键 / WASD、手机滑动屏幕与屏幕方向键三种操作方式，空格可随时暂停。最高分会保存在本地。\n\n适合碎片时间快速来一局，单局通常 30 秒到 3 分钟。",
    categorySlug: "casual",
    tags: "贪吃蛇,街机,休闲,反应",
    playUrl: `${APP_BASE}/play/snake.html`,
    sourceName: "PlayNest 游巢",
    sourceUrl: `${APP_BASE}/play/snake.html`,
    developer: "游巢工作室",
    version: "1.0",
    embedStatus: "embeddable",
    embedDetail: "平台自托管游戏，同源页面允许本站 iframe 嵌入",
    featuredOrder: 3,
    playCount: 268,
    views: 742,
    status: "approved",
    screenshots: [],
  },
  {
    slug: "neon-brick",
    title: "霓虹打砖块",
    summary: "打砖块经典玩法，挡板反弹小球打光所有砖块，三条命挑战高分。",
    description:
      "霓虹打砖块是一款即时反应类小游戏：移动挡板接住小球，把上方的砖块全部打光即可通关。小球击中挡板的不同位置会改变反弹角度，越靠边反弹角度越大。\n\n共三条命，掉球扣一条；随着击打次数增加球速会逐渐变快。支持鼠标移动、手机拖动挡板与键盘左右方向键操作，空格或点击画面即可发射。\n\n单局约 2–5 分钟，最高分保存在本地。",
    categorySlug: "action",
    tags: "打砖块,街机,动作,反射",
    playUrl: `${APP_BASE}/play/brick-breaker.html`,
    sourceName: "PlayNest 游巢",
    sourceUrl: `${APP_BASE}/play/brick-breaker.html`,
    developer: "游巢工作室",
    version: "1.0",
    embedStatus: "embeddable",
    embedDetail: "平台自托管游戏，同源页面允许本站 iframe 嵌入",
    featuredOrder: null,
    playCount: 194,
    views: 516,
    status: "approved",
    screenshots: [],
  },
  {
    slug: "memory-flip",
    title: "记忆翻牌",
    summary: "十六张牌八对图案，翻牌找配对，步数越少越厉害。",
    description:
      "记忆翻牌是一款考验短期记忆的益智小游戏：16 张牌背面朝上，每两张一组图案，每次翻开两张，图案相同即配对成功并保持翻开，不同则短暂展示后翻回。\n\n全部 8 对配对完成即通关，界面实时记录步数与用时，最佳步数保存在本地。规则一看就懂，适合放松与专注力训练。\n\n单局约 1–3 分钟。",
    categorySlug: "puzzle",
    tags: "记忆,益智,专注,休闲",
    playUrl: `${APP_BASE}/play/memory-flip.html`,
    sourceName: "PlayNest 游巢",
    sourceUrl: `${APP_BASE}/play/memory-flip.html`,
    developer: "游巢工作室",
    version: "1.0",
    embedStatus: "embeddable",
    embedDetail: "平台自托管游戏，同源页面允许本站 iframe 嵌入",
    featuredOrder: null,
    playCount: 131,
    views: 388,
    status: "approved",
    screenshots: [],
  },
  {
    slug: "whack-a-mole",
    title: "打地鼠",
    summary: "六十秒连打冒头的地鼠，连续命中还能叠加连击加分。",
    description:
      "打地鼠是一款考验反应速度的休闲小游戏：9 个洞里随机冒头的地鼠，在它缩回去之前点中即可得分，连续命中会额外加分，被打断则连击清零。\n\n限时 60 秒，随着时间推进地鼠冒头与缩回的节奏都会变快。支持鼠标点击、手机点按与键盘 1–9 敲击对应格子，最高分保存在本地。\n\n单局 1 分钟，非常适合碎片时间。",
    categorySlug: "casual",
    tags: "打地鼠,反应,休闲,街机",
    playUrl: `${APP_BASE}/play/whack-a-mole.html`,
    sourceName: "PlayNest 游巢",
    sourceUrl: `${APP_BASE}/play/whack-a-mole.html`,
    developer: "游巢工作室",
    version: "1.0",
    embedStatus: "embeddable",
    embedDetail: "平台自托管游戏，同源页面允许本站 iframe 嵌入",
    featuredOrder: null,
    playCount: 76,
    views: 214,
    status: "approved",
    screenshots: [],
  },
  {
    slug: "match-clear",
    title: "配对消除",
    summary: "点击相邻的相同图案消除，方块落下补位，60 秒冲击高分。",
    description:
      "配对消除是一款轻松的连消类益智游戏：8×8 棋盘上铺满六种图案，点击上下左右相邻且图案相同的两个方块即可消除，上方方块会落下补位并从顶部补充新方块。\n\n连续快速消除会叠加连击倍率，最高 ×5。当棋盘上不存在任何可消对时，会自动重排并给出提示。限时 60 秒，最高分保存在本地。\n\n单局 1 分钟，规则简单、节奏轻快。",
    categorySlug: "puzzle",
    tags: "消除,配对,益智,休闲",
    playUrl: `${APP_BASE}/play/match-clear.html`,
    sourceName: "PlayNest 游巢",
    sourceUrl: `${APP_BASE}/play/match-clear.html`,
    developer: "游巢工作室",
    version: "1.0",
    embedStatus: "embeddable",
    embedDetail: "平台自托管游戏，同源页面允许本站 iframe 嵌入",
    featuredOrder: null,
    playCount: 69,
    views: 198,
    status: "approved",
    screenshots: [],
  },
  {
    slug: "connect-four",
    title: "四子棋对战",
    summary: "经典四子棋，与 AI 或好友轮流落子，先连成四子者胜。",
    description:
      "四子棋是一款规则简单的策略棋类游戏：玩家轮流把棋子投入七列棋盘，率先在横、竖、斜任一方向连成四子的一方获胜。\n\n支持本地双人对战与 AI 对手，适合碎片时间快速开局。\n\n操作方式：点击列号投入棋子。",
    categorySlug: "strategy",
    tags: "棋类,双人,策略,回合制",
    playUrl: "https://kenrick95.github.io/c4/",
    sourceName: "GitHub Pages",
    sourceUrl: "https://kenrick95.github.io/c4/",
    developer: "Kenrick Ng",
    version: "1.4",
    embedStatus: "embeddable",
    embedDetail: "未发现禁止嵌入的响应头，仍须人工试玩确认（HTTP 200）",
    featuredOrder: 1,
    playCount: 1284,
    views: 3120,
    status: "approved",
    screenshots: [],
  },
  {
    slug: "untrusted",
    title: "Untrusted 代码迷城",
    summary: "用修改 JavaScript 代码的方式逃出关卡的元编程解谜游戏。",
    description:
      "Untrusted 是一款「用代码逃脱」的解谜游戏：你需要阅读并修改每个关卡中的 JavaScript 源码，改变地图与规则，帮助主角找到出口。\n\n适合有一定编程基础、喜欢动脑的玩家。全部关卡均可离线游玩。\n\n操作方式：方向键移动，右侧编辑器修改代码后重新执行。",
    categorySlug: "indie",
    tags: "编程,解谜,元游戏,JavaScript",
    playUrl: "https://alexnisnevich.github.io/untrusted/",
    sourceName: "GitHub Pages",
    sourceUrl: "https://alexnisnevich.github.io/untrusted/",
    developer: "Alex Nisnevich",
    version: "1.0",
    embedStatus: "embeddable",
    embedDetail: "未发现禁止嵌入的响应头，仍须人工试玩确认（HTTP 200）",
    featuredOrder: 2,
    playCount: 932,
    views: 2410,
    status: "approved",
    screenshots: [],
  },
  {
    slug: "ztype",
    title: "ZType 打字风暴",
    summary: "用键盘击落来袭的单词飞船，练习英文打字速度的街机游戏。",
    description:
      "ZType 是一款把打字练习包装成太空射击的街机游戏：单词随敌机从上方压境，正确输入即可击落，输入错误则会失去护盾。\n\n难度会随分数上升，是练习盲打与反应速度的高效方式。\n\n操作方式：直接敲击键盘输入单词。",
    categorySlug: "casual",
    tags: "打字,街机,英文,练习",
    playUrl: "https://zty.pe/",
    sourceName: "ZType",
    sourceUrl: "https://zty.pe/",
    developer: "Phoboslab",
    version: "2.0",
    embedStatus: "embeddable",
    embedDetail: "未发现禁止嵌入的响应头，仍须人工试玩确认（HTTP 200）",
    featuredOrder: 3,
    playCount: 764,
    views: 1980,
    status: "approved",
    screenshots: [],
  },
  {
    slug: "game-2048",
    title: "2048 数字方块",
    summary: "滑动合并相同数字，挑战合成 2048 方块的经典休闲游戏。",
    description:
      "2048 是移动端最广为人知的数字合并游戏：在 4×4 棋盘上滑动，相同数字相加，目标是合成 2048。\n\n该站点通过 CSP frame-ancestors 限制了第三方嵌入，站内会显示兜底提示，可通过「新窗口打开」在原始页面游玩。",
    categorySlug: "puzzle",
    tags: "数字,合并,休闲,经典",
    playUrl: "https://play2048.co/",
    sourceName: "play2048.co",
    sourceUrl: "https://play2048.co/",
    developer: "Gabriele Cirulli",
    version: "1.0",
    embedStatus: "blocked",
    embedDetail: "CSP frame-ancestors 限制为「'self' https://next.play2048.co https://play2048.co https://play2048-co.translate.goog」（HTTP 200）",
    featuredOrder: null,
    playCount: 512,
    views: 1420,
    status: "approved",
    screenshots: [],
  },
  {
    slug: "star-pinball",
    title: "星海弹球（投稿示例）",
    summary: "一款仍在审核中的弹球小游戏投稿示例。",
    description: "示例投稿，用于演示审核队列：包含 URL 安全检测、嵌入检测与四项人工审核清单。",
    categorySlug: "action",
    tags: "弹球,街机",
    playUrl: "https://kenrick95.github.io/c4/",
    sourceName: "示例来源",
    sourceUrl: "https://kenrick95.github.io/c4/",
    developer: "像素阿飞",
    version: "0.9",
    embedStatus: "embeddable",
    embedDetail: "未发现禁止嵌入的响应头，仍须人工试玩确认（HTTP 200）",
    featuredOrder: null,
    playCount: 0,
    views: 3,
    status: "pending",
    screenshots: [],
  },
  {
    slug: "pixel-farm",
    title: "像素农场（已驳回示例）",
    summary: "因缺少版权授权材料被驳回的投稿示例。",
    description: "示例投稿，用于演示驳回流程与驳回原因展示。",
    categorySlug: "casual",
    tags: "像素,模拟",
    playUrl: "https://zty.pe/",
    sourceName: "未知来源",
    sourceUrl: "",
    developer: "",
    version: "",
    embedStatus: "embeddable",
    embedDetail: "未发现禁止嵌入的响应头，仍须人工试玩确认（HTTP 200）",
    featuredOrder: null,
    playCount: 0,
    views: 0,
    status: "rejected",
    rejectReason: "缺少版权授权材料：请补充游戏作者授权说明或来源页面的权属信息后重新提交。",
    screenshots: [],
  },
];

async function main() {
  console.log("[seed] 开始初始化数据…");

  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 11);
  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { role: "admin", status: "active" },
    create: {
      email: ADMIN_EMAIL,
      passwordHash: adminHash,
      displayName: ADMIN_NAME,
      role: "admin",
    },
  });
  console.log(`[seed] 管理员就绪：${admin.email}`);

  const demoHash = await bcrypt.hash(DEMO_PASSWORD, 11);
  const author = await prisma.user.upsert({
    where: { email: "author@playnest.local" },
    update: {},
    create: {
      email: "author@playnest.local",
      passwordHash: demoHash,
      displayName: "像素阿飞",
      role: "user",
    },
  });
  const fan = await prisma.user.upsert({
    where: { email: "player@playnest.local" },
    update: {},
    create: {
      email: "player@playnest.local",
      passwordHash: demoHash,
      displayName: "周末玩家",
      role: "user",
    },
  });

  const categoryMap = new Map();
  for (const category of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, icon: category.icon, description: category.description, sortOrder: category.sortOrder },
      create: category,
    });
    categoryMap.set(category.slug, record);
  }
  console.log(`[seed] 分类就绪：${CATEGORIES.length} 个`);

  const games = [];
  for (const item of GAMES) {
    const category = categoryMap.get(item.categorySlug);
    const isOwnerAuthor = item.status !== "approved" || item.slug === "star-pinball";
    const record = await prisma.game.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        slug: item.slug,
        title: item.title,
        summary: item.summary,
        description: item.description,
        categoryId: category.id,
        tags: item.tags,
        playUrl: item.playUrl,
        sourceName: item.sourceName,
        sourceUrl: item.sourceUrl,
        developer: item.developer,
        version: item.version,
        embedStatus: item.embedStatus,
        embedDetail: item.embedDetail,
        embedCheckedAt: new Date(),
        screenshotUrls: JSON.stringify(item.screenshots || []),
        status: item.status,
        rejectReason: item.rejectReason || "",
        featuredOrder: item.featuredOrder ?? null,
        playCount: item.playCount,
        views: item.views,
        publishedAt: item.status === "approved" ? new Date(Date.now() - 86400000 * 3) : null,
        contentChecked: item.status === "approved",
        screenshotChecked: item.status === "approved",
        rightsConfirmed: item.status === "approved",
        securityChecked: item.status === "approved",
        authorId: isOwnerAuthor ? author.id : fan.id,
      },
    });
    games.push(record);
  }
  console.log(`[seed] 游戏就绪：${games.length} 个`);

  const approved = games.filter((game) => game.status === "approved");

  // 评分
  const scores = [5, 4, 4, 3, 5, 4];
  for (const [index, game] of approved.entries()) {
    const reviewers = [author, fan];
    for (const [reviewerIndex, reviewer] of reviewers.entries()) {
      const score = scores[(index + reviewerIndex) % scores.length];
      await prisma.review.upsert({
        where: { gameId_userId: { gameId: game.id, userId: reviewer.id } },
        update: { score },
        create: { gameId: game.id, userId: reviewer.id, score },
      });
    }
  }

  // 评论
  const commentSeeds = [
    { gameSlug: "connect-four", name: "周末玩家", userId: fan.id, content: "AI 难度刚好，通勤路上开了三局，规则一看就懂。" },
    { gameSlug: "untrusted", name: "像素阿飞", userId: author.id, content: "第一次见到改代码通关的玩法，第 3 关卡了很久，很上头。" },
    { gameSlug: "ztype", name: "周末玩家", userId: fan.id, content: "用来练打字意外地有效，第一次打到 3000 分。" },
  ];
  for (const seed of commentSeeds) {
    const game = games.find((item) => item.slug === seed.gameSlug);
    if (!game) continue;
    const exists = await prisma.comment.findFirst({
      where: { gameId: game.id, content: seed.content },
    });
    if (!exists) {
      await prisma.comment.create({
        data: {
          gameId: game.id,
          userId: seed.userId,
          anonymousName: seed.name,
          content: seed.content,
          status: "visible",
        },
      });
    }
  }

  // 近 7 天游玩事件（用于排行榜与统计）
  const today = new Date();
  for (const game of approved) {
    for (let dayOffset = 0; dayOffset < 7; dayOffset += 1) {
      const date = new Date(today);
      date.setDate(date.getDate() - dayOffset);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
        date.getDate(),
      ).padStart(2, "0")}`;
      const sessions = Math.max(1, 4 - dayOffset) + (game.featuredOrder ?? 0);
      for (let index = 0; index < sessions; index += 1) {
        await prisma.playEvent
          .create({
            data: {
              gameId: game.id,
              sessionKey: `seed-${game.slug}-${key}-${index}`,
              kind: index === 0 && dayOffset % 2 === 0 ? "view" : "play",
              date: key,
              playedAt: date,
            },
          })
          .catch(() => undefined);
      }
    }
  }

  await prisma.report.upsert({
    where: { id: "seed-report-1" },
    update: {},
    create: {
      id: "seed-report-1",
      targetType: "comment",
      targetId: (await prisma.comment.findFirst({ where: { content: { contains: "3000 分" } } }))?.id ?? "none",
      reason: "其他问题",
      detail: "示例举报：用于演示后台处理流程，可标记为忽略。",
      status: "open",
    },
  });

  await prisma.setting.upsert({
    where: { key: "announcement" },
    update: {},
    create: { key: "announcement", value: "欢迎来到 PlayNest 游巢：所有游戏均经人工审核，第三方游戏版权归原作者所有。" },
  });

  await prisma.auditLog.create({
    data: {
      adminId: admin.id,
      action: "seed.init",
      entityType: "system",
      entityId: "seed",
      metadata: JSON.stringify({ games: games.length, categories: CATEGORIES.length }),
    },
  });

  console.log("[seed] 完成。管理员账号：", ADMIN_EMAIL);
}

main()
  .catch((error) => {
    console.error("[seed] 失败", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
