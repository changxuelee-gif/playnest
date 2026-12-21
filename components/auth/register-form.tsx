"use client";

import Link from "next/link";
import { registerAction } from "@/lib/actions/auth";
import { useActionForm } from "@/lib/forms/use-action-form";
import { Field, FieldError, Input, Label } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export function RegisterForm() {
  const { state, pending, onSubmit } = useActionForm(registerAction);

  return (
    <form onSubmit={onSubmit} noValidate>
      <Field>
        <Label htmlFor="displayName" required hint="2–24 个字符">
          昵称
        </Label>
        <Input
          id="displayName"
          name="displayName"
          autoComplete="nickname"
          required
          maxLength={24}
          placeholder="展示在评论与投稿中的名字"
          invalid={Boolean(state.fields?.displayName)}
        />
        <FieldError message={state.fields?.displayName} />
      </Field>
      <Field>
        <Label htmlFor="email" required>
          邮箱
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          invalid={Boolean(state.fields?.email)}
        />
        <FieldError message={state.fields?.email} />
      </Field>
      <Field>
        <Label htmlFor="password" required hint="至少 8 位，含字母与数字">
          密码
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          invalid={Boolean(state.fields?.password)}
        />
        <FieldError message={state.fields?.password} />
      </Field>
      <Field>
        <Label htmlFor="confirmPassword" required>
          确认密码
        </Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          invalid={Boolean(state.fields?.confirmPassword)}
        />
        <FieldError message={state.fields?.confirmPassword} />
      </Field>

      <p className="mb-3 text-[11px] leading-relaxed text-muted">
        注册即表示你同意
        <Link href="/terms" className="mx-1 text-aqua hover:underline">
          用户协议
        </Link>
        与
        <Link href="/privacy" className="mx-1 text-aqua hover:underline">
          隐私政策
        </Link>
        。
      </p>

      {state.error ? (
        <p role="alert" className="mb-3 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "创建中…" : "创建账号"}
      </Button>
      <p className="mt-3 text-center text-xs text-muted">
        已有账号？
        <Link href="/login" className="ml-1 text-aqua hover:underline">
          直接登录
        </Link>
      </p>
    </form>
  );
}
