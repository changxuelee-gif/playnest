"use client";

import Link from "next/link";
import { loginAction } from "@/lib/actions/auth";
import { useActionForm } from "@/lib/forms/use-action-form";
import { Field, FieldError, Input, Label } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export function LoginForm({ next }: { next: string }) {
  const { state, pending, onSubmit } = useActionForm(loginAction);

  return (
    <form onSubmit={onSubmit} noValidate>
      <input type="hidden" name="next" value={next} />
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
        <Label htmlFor="password" required>
          密码
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="请输入密码"
          invalid={Boolean(state.fields?.password)}
        />
        <FieldError message={state.fields?.password} />
      </Field>

      {state.error ? (
        <p role="alert" className="mb-3 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "登录中…" : "登录"}
      </Button>
      <p className="mt-3 text-center text-xs text-muted">
        还没有账号？
        <Link href="/register" className="ml-1 text-aqua hover:underline">
          免费注册
        </Link>
      </p>
    </form>
  );
}
