"use client";

import { startTransition, useActionState } from "react";
import type { ActionState } from "@/lib/actions/types";

type ServerAction = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/**
 * 包装 useActionState：
 * 1. 手动构造 FormData（含 submitter 的 name/value），保证多按钮表单能区分意图；
 * 2. 阻止 React 在提交后重置表单，校验失败时用户已填内容不会丢失。
 */
export function useActionForm(action: ServerAction) {
  const [state, dispatch, pending] = useActionState<ActionState, FormData>(action, {});

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(form, submitter ?? undefined);
    startTransition(() => {
      void dispatch(formData);
    });
  };

  return { state, pending, onSubmit };
}
