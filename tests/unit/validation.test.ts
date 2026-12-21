import { describe, expect, it } from "vitest";
import {
  commentSchema,
  gameDraftSchema,
  gameSubmitSchema,
  registerSchema,
  reportSchema,
} from "@/lib/validation/schemas";
import { filterContent, sanitizeText } from "@/lib/security/content";
import { formatNumber, parseJsonArray, slugify, splitTags, todayKey } from "@/lib/utils";

describe("账号校验", () => {
  it("拒绝弱密码与不一致的确认密码", () => {
    expect(
      registerSchema.safeParse({
        email: "a@b.com",
        displayName: "玩家",
        password: "abc",
        confirmPassword: "abc",
      }).success,
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        email: "a@b.com",
        displayName: "玩家",
        password: "abc12345",
        confirmPassword: "abc123456",
      }).success,
    ).toBe(false);
  });

  it("接受合法注册并归一化邮箱", () => {
    const parsed = registerSchema.safeParse({
      email: "  User@Example.COM ",
      displayName: "玩家一号",
      password: "abc12345",
      confirmPassword: "abc12345",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.email).toBe("user@example.com");
  });
});

describe("投稿校验", () => {
  const base = {
    title: "示例游戏",
    categoryId: "cat_1",
    playUrl: "https://example.com/game",
  };

  it("草稿可不勾选授权，提交必须勾选", () => {
    expect(gameDraftSchema.safeParse({ ...base, rightsConfirmed: false }).success).toBe(true);
    expect(gameSubmitSchema.safeParse({ ...base, rightsConfirmed: false }).success).toBe(false);
    expect(gameSubmitSchema.safeParse({ ...base, rightsConfirmed: true }).success).toBe(true);
  });

  it("拒绝内网游戏地址", () => {
    const result = gameSubmitSchema.safeParse({
      ...base,
      playUrl: "http://192.168.1.2/game",
      rightsConfirmed: true,
    });
    expect(result.success).toBe(false);
  });

  it("标题过短被拒绝", () => {
    expect(gameSubmitSchema.safeParse({ ...base, title: "A", rightsConfirmed: true }).success).toBe(false);
  });
});

describe("互动校验", () => {
  it("评论长度边界", () => {
    expect(commentSchema.safeParse({ gameId: "g", content: "好" }).success).toBe(false);
    expect(commentSchema.safeParse({ gameId: "g", content: "很好玩" }).success).toBe(true);
  });

  it("举报类型白名单", () => {
    expect(reportSchema.safeParse({ targetType: "user", targetId: "x", reason: "测试" }).success).toBe(false);
    expect(reportSchema.safeParse({ targetType: "game", targetId: "x", reason: "其他问题" }).success).toBe(true);
  });
});

describe("内容与工具函数", () => {
  it("敏感词替换", () => {
    const { text, hits } = filterContent("这里有赌博内容");
    expect(hits).toBe(1);
    expect(text).not.toContain("赌博");
  });

  it("剔除控制字符", () => {
    expect(sanitizeText("  a\u0000b  ")).toBe("ab");
  });

  it("slug 生成", () => {
    expect(slugify("Neon Runner 2")).toBe("neon-runner-2");
    expect(slugify("霓虹跑酷")).toBe("");
  });

  it("标签与 JSON 解析", () => {
    expect(splitTags("a, b ,,c")).toEqual(["a", "b", "c"]);
    expect(parseJsonArray('["https://a.com/1.png"]')).toHaveLength(1);
    expect(parseJsonArray("not-json")).toEqual([]);
  });

  it("数字格式与日期键", () => {
    expect(formatNumber(999)).toBe("999");
    expect(formatNumber(1200)).toBe("1.2k");
    expect(todayKey(new Date("2026-01-02T10:00:00"))).toBe("2026-01-02");
  });
});
