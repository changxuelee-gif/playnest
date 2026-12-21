import { expect, test } from "@playwright/test";

/**
 * 核心闭环 E2E：注册 → 投稿 → 管理员审核上架 → 前台游玩/评分/收藏/评论/举报 → 越权拦截
 * 运行前需完成迁移与种子数据：npx prisma migrate deploy && npx prisma db seed
 */
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@playnest.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "PlayNest@2024";
const stamp = Date.now().toString().slice(-6);
const email = `e2e${stamp}@playnest.local`;
const password = "E2ePass123";
const title = `E2E Runner ${stamp}`;
const slug = `e2e-runner-${stamp}`;

test.describe.configure({ mode: "serial" });

test("未登录访问受保护页面会跳转登录", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/account/submissions");
  await expect(page).toHaveURL(/\/login/);
});

test("注册后可进入我的投稿，弱密码与重复邮箱被拒绝", async ({ page }) => {
  await page.goto("/register");
  await page.fill("#displayName", "E2E 玩家");
  await page.fill("#email", email);
  await page.fill("#password", "abc");
  await page.fill("#confirmPassword", "abc");
  await page.getByRole("button", { name: "创建账号" }).click();
  await expect(page.getByRole("alert").first()).toBeVisible();

  await page.fill("#password", password);
  await page.fill("#confirmPassword", password);
  await page.getByRole("button", { name: "创建账号" }).click();
  await expect(page).toHaveURL(/\/account\/submissions/);

  const other = await page.context().browser()?.newContext();
  const otherPage = await other!.newPage();
  await otherPage.goto("/register");
  await otherPage.fill("#displayName", "重复邮箱");
  await otherPage.fill("#email", email);
  await otherPage.fill("#password", password);
  await otherPage.fill("#confirmPassword", password);
  await otherPage.getByRole("button", { name: "创建账号" }).click();
  await expect(otherPage.getByRole("alert").first()).toContainText("已注册");
  await other!.close();
});

test("投稿必须勾选版权声明，提交后进入待审核", async ({ page }) => {
  await page.goto("/login");
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.getByRole("button", { name: "登录" }).click();
  await expect(page).toHaveURL(/\/account\/submissions/);

  await page.goto("/account/submissions/new");
  await page.fill("#title", title);
  await page.fill("#summary", "E2E 自动化投稿示例");
  await page.selectOption("#categoryId", { index: 1 });
  await page.fill("#playUrl", "https://kenrick95.github.io/c4/");
  await page.getByRole("button", { name: "提交审核" }).click();
  await expect(page.getByRole("alert").first()).toBeVisible();

  await page.check("#rightsConfirmed");
  await page.getByRole("button", { name: "提交审核" }).click();
  await expect(page).toHaveURL(/submitted=1/, { timeout: 40_000 });
  await expect(page.getByText(title)).toBeVisible();
});

test("管理员完成四项确认后通过审核，游戏出现在前台", async ({ page }) => {
  await page.goto("/login");
  await page.fill("#email", ADMIN_EMAIL);
  await page.fill("#password", ADMIN_PASSWORD);
  await page.getByRole("button", { name: "登录" }).click();
  await expect(page).toHaveURL(/\/account\/submissions/);

  await page.goto("/admin/games?status=pending");
  await page.locator("tr", { hasText: title }).getByRole("link", { name: "审核" }).click();
  await expect(page).toHaveURL(/\/admin\/games\//);

  await page.locator('input[name="contentChecked"]').check();
  await page.locator('input[name="screenshotChecked"]').check();
  await page.locator('input[name="rightsConfirmed"]').check();
  await page.locator('input[name="securityChecked"]').check();
  await page.getByRole("button", { name: /通过并上架/ }).click();
  await expect(page.getByText("审核结果已保存")).toBeVisible();

  const response = await page.goto(`/games/${slug}`);
  expect(response?.status()).toBe(200);
});

test("游客可试玩、评分、收藏、评论与举报", async ({ page }) => {
  await page.goto(`/games/${slug}`);
  await page.getByRole("button", { name: /开始游玩/ }).click();
  await expect(page.locator("iframe")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "全屏游玩" })).toBeVisible();
  await expect(page.getByRole("link", { name: "在新窗口打开游戏" })).toBeVisible();

  await page.getByRole("button", { name: "评 5 星" }).click();
  await expect(page.getByText("已提交 5 星评分")).toBeVisible();

  await page.getByRole("button", { name: /收藏/ }).click();
  await expect(page.getByRole("button", { name: /已收藏/ })).toBeVisible();

  await page.fill("#comment-content", "E2E 评论：加载正常。");
  await page.getByRole("button", { name: "发布评论" }).click();
  await expect(page.getByText("评论已发布")).toBeVisible();

  await page.getByRole("button", { name: /举报游戏/ }).click();
  await expect(page.locator("dialog[open]")).toHaveCount(1);
  await page.selectOption('dialog[open] select[name="reason"]', { index: 1 });
  await page.getByRole("button", { name: "提交举报" }).click();
  await expect(page.getByText("举报已提交，管理员会尽快核实")).toBeVisible();

  await page.goto("/favorites");
  await expect(page.getByText(title)).toBeVisible();
});

test("未上架游戏公开访问返回 404", async ({ request }) => {
  const response = await request.get("/games/star-pinball");
  expect(response.status()).toBe(404);
});

test("健康检查返回数据库状态", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBeTruthy();
  const payload = await response.json();
  expect(payload.data.database).toBe("ok");
});
