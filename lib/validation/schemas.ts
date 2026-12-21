import { z } from "zod";
import { checkUrlShape } from "@/lib/security/url";

export const emailSchema = z
  .string()
  .trim()
  .min(5, "请输入邮箱")
  .max(120, "邮箱过长")
  .email("邮箱格式不正确")
  .transform((v) => v.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "密码至少 8 位")
  .max(72, "密码最多 72 位")
  .regex(/[A-Za-z]/, "密码需包含字母")
  .regex(/[0-9]/, "密码需包含数字");

export const registerSchema = z
  .object({
    email: emailSchema,
    displayName: z.string().trim().min(2, "昵称至少 2 个字符").max(24, "昵称最多 24 个字符"),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "两次输入的密码不一致",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "请输入密码"),
});

const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .transform((v) => (v && v.length > 0 ? v : ""))
  .refine((v) => v === "" || checkUrlShape(v).ok, {
    message: "网址格式不正确或不被允许",
  });

export const playUrlSchema = z
  .string()
  .trim()
  .min(1, "请填写游戏网址")
  .max(2048)
  .superRefine((value, ctx) => {
    const result = checkUrlShape(value);
    if (!result.ok) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: result.reason });
    }
  });

export const gameDraftSchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().min(2, "名称至少 2 个字符").max(60, "名称最多 60 个字符"),
  summary: z.string().trim().max(140, "简介最多 140 字").optional().default(""),
  description: z.string().trim().max(4000, "详细说明最多 4000 字").optional().default(""),
  categoryId: z.string().trim().min(1, "请选择分类"),
  tags: z.string().trim().max(120, "标签过长").optional().default(""),
  coverUrl: optionalUrl,
  screenshotUrls: z.string().trim().max(2000).optional().default(""),
  playUrl: playUrlSchema,
  sourceName: z.string().trim().max(60).optional().default(""),
  sourceUrl: optionalUrl,
  developer: z.string().trim().max(60).optional().default(""),
  version: z.string().trim().max(24).optional().default(""),
  rightsConfirmed: z.boolean().optional().default(false),
});

export const gameSubmitSchema = gameDraftSchema.extend({
  rightsConfirmed: z.literal(true, {
    errorMap: () => ({ message: "提交审核前必须确认版权授权声明" }),
  }),
});

export const ratingSchema = z.object({
  gameId: z.string().min(1),
  score: z.coerce.number().int().min(1, "评分最低 1 星").max(5, "评分最高 5 星"),
});

export const commentSchema = z.object({
  gameId: z.string().min(1),
  anonymousName: z.string().trim().max(20).optional().default("游客"),
  content: z.string().trim().min(2, "评论至少 2 个字符").max(500, "评论最多 500 字"),
});

export const reportSchema = z.object({
  targetType: z.enum(["game", "comment"]),
  targetId: z.string().min(1),
  reason: z.string().trim().min(2, "请选择举报原因").max(80),
  detail: z.string().trim().max(500, "补充说明最多 500 字").optional().default(""),
});

export const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "请填写分类名称").max(20, "分类名称最多 20 字"),
  slug: z
    .string()
    .trim()
    .min(1, "请填写 slug")
    .max(40)
    .regex(/^[a-z0-9-]+$/, "slug 只能包含小写字母、数字和连字符"),
  description: z.string().trim().max(200).optional().default(""),
  icon: z.string().trim().max(8).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const reviewDecisionSchema = z.object({
  gameId: z.string().min(1),
  decision: z.enum(["approve", "reject", "remove", "republish"]),
  rejectReason: z.string().trim().max(500).optional().default(""),
  contentChecked: z.boolean().optional().default(false),
  screenshotChecked: z.boolean().optional().default(false),
  rightsConfirmed: z.boolean().optional().default(false),
  securityChecked: z.boolean().optional().default(false),
});

export const adminUserSchema = z.object({
  userId: z.string().min(1),
  action: z.enum(["promote", "demote", "disable", "enable"]),
});

export type FieldErrors = Record<string, string>;

export function flattenErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}
