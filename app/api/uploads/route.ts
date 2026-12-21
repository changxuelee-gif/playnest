import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { saveUpload } from "@/lib/uploads";
import { assertSameOrigin } from "@/lib/security/csrf";
import { rateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "请先登录后再上传图片" } },
      { status: 401 },
    );
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: { code: "CSRF", message: "来源校验失败" } }, { status: 403 });
  }
  const limit = rateLimit(`upload:${user.id}`, 20, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "上传过于频繁，请稍后再试" } },
      { status: 429 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: { code: "BAD_REQUEST", message: "请求体解析失败" } }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: { code: "BAD_REQUEST", message: "请选择图片文件" } }, { status: 400 });
  }

  const result = await saveUpload(file);
  if (!result.ok) {
    return NextResponse.json({ error: { code: "INVALID_FILE", message: result.error } }, { status: 400 });
  }
  return NextResponse.json({ data: { url: result.url } });
}
